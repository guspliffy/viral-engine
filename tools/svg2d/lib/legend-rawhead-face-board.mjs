// Rawhead FACE board (T-B6b, 10 Dec 2026): the face in the crack, 4 beats in their shot cameras, room behind/over it, masked by the
// sets' slitMask (via rawhead()). Out of scope: arm, hands, people.
//   node tools/svg2d/lib/legend-rawhead-face-board.mjs   -> out/rawhead/creature/face-sheet.jpg (each beat at 4 times, <= 1200 px),
//                                                          face-phone.jpg (frame 0 at 360 x 640), face-f0.jpg (frame 0 full size)
//   node tools/svg2d/headcheck.mjs tools/svg2d/lib/legend-rawhead-face-board.mjs
// TIMELINE / DUR / draw(t): beat "eye" 0-2.6 (shot 1), "slide" 2.6-5.3 (shot 2), "speak" 5.3-7.5 (shot 17), "up" 7.5-9.0 (shot 26).
// CRACK: the brief asks crack 1.0 = 14 cm; sets GEO.leafAngle clamps crack to 1 = 12 cm, so this board passes crack 1 + swing SW14
//        (the swing that adds the missing 2 cm at the free edge: leafAngle = lerp(asin(12/48), 75, swing) = asin(14/48)). LOCAL override.
// F: shot 1 gets an F override (FACE_PX_F0 tall face at frame 0); every other beat uses its shot's camera (SHOTS[n]) unchanged.
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import * as RS from "./legend-rawhead-sets.mjs";
import { LK, threatOf, LT } from "./legend-rawhead-look.mjs";
import * as RC from "./legend-rawhead-creature.mjs";

export const W = 1080, H = 1920, FPS = 30;
export const TIMELINE = [{ id: "eye", at: 0, end: 2.6 }, { id: "slide", at: 2.6, end: 5.3 }, { id: "speak", at: 5.3, end: 7.5 }, { id: "up", at: 7.5, end: 9.0 }];
export const DUR = 9.0;
const R2D = 180 / Math.PI;
export const CRACK = 1, SW14 = (Math.asin(14 / 48) * R2D - Math.asin(12 / 48) * R2D) / (75 - Math.asin(12 / 48) * R2D);
export const FACE_PX_F0 = 520;

// shot-1 F: scale the view's F so the face is FACE_PX_F0 tall at t 0 (measured once, unmasked, at the view's own F)
// + cx/cy so the head origin keeps its F-1100 screen point (zoom about the face; with F alone the face drops off the bottom edge)
let F0 = null;
function f0() {
  if (F0) return F0;
  RC.resetIds();
  const c = RS.cam("frame0", 0, RS.SHOTS[1]), F = RS.VIEWS.frame0.push[0];
  const fh = RC.rawhead(LK, c, 0, "eye", { crack: CRACK, swing: SW14, mask: false }).faceH;
  const F1 = Math.round(F * FACE_PX_F0 / fh), q = c.project([291, 74, 60]), a = (q.x - 540) / F, b = (960 - q.y) / F;
  F0 = { F: F1, cx: Math.round(540 + (F - F1) * a), cy: Math.round(960 + (F1 - F) * b) };
  return F0;
}
function camFor(beat, u) {
  const n = RC.BEAT_SHOT[beat], sh = RS.SHOTS[n];
  if (n === 1) { const z = f0(); return RS.cam(sh.view, u, { ...sh, push: [z.F, Math.round(z.F * 1200 / 1100)], cx: z.cx, cy: z.cy }); }
  return RS.cam(sh.view, u, sh);
}

export function frame(beat, t, o = {}) {
  const n = RC.BEAT_SHOT[beat], T = RS.SHOTS[n].t + t, u = t / RC.BEAT_DUR[beat];
  const c = camFor(beat, u);
  RS.resetIds(); RC.resetIds(); LK.mood(threatOf(n, T));
  const cand = Math.max(LT.level("candleTom", T), LT.level("candleGran", T)), fire = LT.level("fire", T);
  const r = RS.room(LK, c, T, { crack: CRACK, swing: SW14, lip: Math.min(1, cand + fire * 0.5) });
  const f = RC.rawhead(LK, c, t, beat, { crack: CRACK, swing: SW14, mask: o.mask });
  const body = `${r.back}${r.inside}${f.svg}${r.leaf}${f.fog}${r.front}`;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}<rect width="${W}" height="${H}" fill="#0c0a0c"/>${body}${LK.grade()}${LK.vignette()}${LK.grain(1 + Math.round(T * FPS))}</svg>`, f };
}
export function draw(t) {
  let i = TIMELINE.length - 1; while (i > 0 && t < TIMELINE[i].at - 1e-9) i--;
  const b = TIMELINE[i];
  return frame(b.id, Math.min(t - b.at, b.end - b.at - 1 / FPS)).svg;
}

// ------------------------------------------------------------------------------------------ the sheet
export const SHEET_T = { eye: [0, 0.4, 0.7, 2.4], slide: [0.3, 1.0, 1.4, 2.0], speak: [0.3, 0.55, 0.95, 1.2], up: [0.0, 0.5, 1.2, 1.45] };
async function sheet() {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
  const out = "/home/user/viral-engine/out/rawhead/creature";
  mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const shot = async (svg, w, h, file, vw = w, vh = h) => {
    const pg = await b.newPage({ viewport: { width: vw, height: vh } }), tmp = mkdtempSync(`${tmpdir()}/rhf-`) + "/p.html";
    writeFileSync(tmp, `<body style="margin:0;background:#000">${svg}</body>`); await pg.goto("file://" + tmp, { waitUntil: "load" });
    await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await pg.close();
  };
  // frame 0 full + phone copy (360 x 640 = the 1080 x 1920 frame scaled 1/3)
  const z = frame("eye", 0);
  console.log("F0", JSON.stringify(f0()), "faceH f0", Math.round(z.f.faceH), "eyes", JSON.stringify(z.f.eyes.map((e) => e.map(Math.round))));
  await shot(z.svg, W, H, `${out}/face-f0.jpg`);
  await shot(z.svg.replace(`width="${W}" height="${H}"`, `width="360" height="640"`), 360, 640, `${out}/face-phone.jpg`);
  // sheet: 4 rows (beats) x 4 cols (times); one page per cell (mask ids collide in one page), then a grid page of the cell jpgs
  const CW = 290, CH = 516, cells = [];
  for (const { id } of TIMELINE) for (const t of SHEET_T[id]) {
    const fr = frame(id, t), file = `${out}/face-cell-${id}-${t}.jpg`;
    await shot(fr.svg.replace(`width="${W}" height="${H}"`, `width="${CW}" height="${CH}"`), CW, CH, file);
    cells.push(`<div style="display:inline-block;width:${CW}px;margin:0 2px 2px 0;color:#ddd;font:12px sans-serif"><img src="file://${file}" width="${CW}" height="${CH}" style="display:block">${id} t=${t} (shot ${RC.BEAT_SHOT[id]}) face ${Math.round(fr.f.faceH)}px</div>`);
  }
  const SW = 4 * (CW + 2), SH = 4 * (CH + 18);
  // open sheet: the same 16 frames UNMASKED, cropped round the face (the face design, without the crack)
  const open = [];
  for (const { id } of TIMELINE) for (const t of SHEET_T[id]) {
    const fr = frame(id, t, { mask: false }), file = `${out}/face-open-${id}-${t}.jpg`, e = fr.f.eyes, cx = e.reduce((a, b) => a + b[0], 0) / (e.length || 1), cy = e.reduce((a, b) => a + b[1], 0) / (e.length || 1), z = fr.f.faceH * 1.5;
    await shot(fr.svg.replace(/viewBox="[^"]*"/, `viewBox="${cx - z / 2} ${cy - z * 0.45} ${z} ${z}"`).replace(`width="${W}" height="${H}"`, `width="${CW}" height="${CW}"`), CW, CW, file);
    open.push(`<div style="display:inline-block;width:${CW}px;margin:0 2px 2px 0;color:#ddd;font:12px sans-serif"><img src="file://${file}" width="${CW}" height="${CW}" style="display:block">open ${id} t=${t}</div>`);
  }
  await shot(`<div style="width:${SW}px;line-height:16px">${open.join("")}</div>`, SW, 4 * (CW + 18), `${out}/face-open-sheet.jpg`);
  await shot(`<div style="width:${SW}px;line-height:0">${cells.join("")}</div>`.replace(/line-height:0/, "line-height:16px"), SW, SH, `${out}/face-sheet.jpg`);
  await b.close();
  console.log("sheets written", out);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await sheet();

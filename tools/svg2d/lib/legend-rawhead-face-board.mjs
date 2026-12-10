// Rawhead FACE board (Fable, 10 Dec 2026): the face in the crack, 4 beats in their shot cameras (SHOTS[n], no override), the bare room
// round it, masked by the sets' slitMask (via rawhead()). Target: design/codex/rawhead-sheet-b. Out of scope: arm, hands, people.
//   node tools/svg2d/lib/legend-rawhead-face-board.mjs   -> out/rawhead/creature/face-sheet.jpg (4 rows = beats, 4 times each; rows also as
//        face-row-<beat>.jpg, 1168 px wide), face-open-sheet.jpg (the same 16 frames UNMASKED, cropped round the head: the design without
//        the crack), face-f0.jpg (frame 0, 1080 x 1920), face-phone.jpg (frame 0 at 360 x 640)
//   node tools/svg2d/lib/legend-rawhead-face-board.mjs proof   -> only face-f0.jpg, face-f0-t2.jpg (t 2.0), face-phone.jpg and face-beats.jpg
//        (FABLE-CHECK 11: row 1 = the EYE TURN 0 / 0.4 / 0.7 / 2.0 cropped round the head in the 14 cm crack; row 2 = the TURN UP of shot 26
//        (t 0 / 0.5 / 0.9 / 1.13) in shot 26's own camera, cropped round the head, the door held at 40 cm + lit 1: a PROOF view, not film frames)
//   node tools/svg2d/headcheck.mjs tools/svg2d/lib/legend-rawhead-face-board.mjs
// TIMELINE / DUR / draw(t): beat "eye" (shot 1), "slide" (shot 2), "speak" (shot 17), "up" (shot 26), each RC.BEAT_DUR long, back to back.
// Times: t = seconds in the shot; T = board seconds (look.mjs SHOT_T). Door: RC.faceDoor(beat, t) (crack 1.0 = 14 cm; 0.64 in shot 17;
// shot 26 swings to 40 cm). Deterministic.
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import * as RS from "./legend-rawhead-sets.mjs";
import { LK, threatOf, LT, SHOT_T, pools } from "./legend-rawhead-look.mjs";
import { resetIds as stockReset } from "./folklore/stock/stock.mjs";
import { actor, play } from "./folklore/stock/actions.mjs";
import { tom, drawPerson } from "./legend-rawhead-people.mjs";
import * as RC from "./legend-rawhead-creature.mjs";

export const W = 1080, H = 1920, FPS = 30;
let acc = 0;
export const TIMELINE = RC.BEATS.face.map((id) => { const b = { id, at: acc, end: Math.round((acc + RC.BEAT_DUR[id]) * 100) / 100 }; acc = b.end; return b; });
export const DUR = acc;

// Tom on tread 5 (top 118): feet, candle flame (hand + 12 cm); the candle's spill on the face + the door's free edge
const TOMP = tom(), AT = actor(TOMP, { dir: 1 });
export const TOM_FEET = [218, 42, 118], TOM_FLAME = [236, 56, 203], FACE_SPILL = [293, 84, 66];
export const POOL_TOM = {}, POOL_FACE = { r: 42, core: 20, k: 2.2, seed: 31 };

export function frame(beat, t, o = {}) {
  const n = RC.BEAT_SHOT[beat], T = SHOT_T[n - 1] + t, u = Math.min(1, t / RC.BEAT_DUR[beat]), sh = RS.SHOTS[o.camShot ?? n];
  const c = RS.cam(sh.view, u, { ...sh, ...(o.cam ?? {}) }), dr = { ...RC.faceDoor(beat, t), ...(o.door ?? {}) };
  RS.resetIds(); RC.resetIds(); LK.mood(threatOf(n, T));
  const cand = Math.max(LT.level("candleTom", T), LT.level("candleGran", T)), fire = LT.level("fire", T);
  const r = RS.room(LK, c, T, { crack: dr.crack, swing: dr.swing, lip: Math.min(1, cand + fire * 0.5) });
  const f = RC.rawhead(LK, c, t, beat, { mask: o.mask, ...dr, ...(o.st ?? {}) });
  // shot 1: Tom halfway up (PLACEHOLDER pose: stock stand on tread 5; the people thread owns his acting) + his candle's warm pool
  let people = "", pool = "", spill = "";
  if (beat === "eye" && o.mask !== false) {
    const ft = c.project(TOM_FEET), fl = c.project(TOM_FLAME);
    try { stockReset(); globalThis.__ARMLOG ??= []; const sT = play(0.4, AT.stand(3)); people = drawPerson(TOMP, sT.pose, { x: ft.x, y: ft.y, k: ft.s * 24, yaw: sT.yaw }); }
    catch (e) { people = `<ellipse cx="${ft.x}" cy="${ft.y - 60 * ft.s}" rx="${14 * ft.s}" ry="${60 * ft.s}" fill="#8a8690"/>`; }
    people += `<path d="M${fl.x},${fl.y - 5.5 * fl.s}Q${fl.x + 2.2 * fl.s},${fl.y - 1 * fl.s} ${fl.x},${fl.y + 1.2 * fl.s}Q${fl.x - 2.2 * fl.s},${fl.y - 1 * fl.s} ${fl.x},${fl.y - 5.5 * fl.s}Z" fill="${LK.M.flame}"/>`;
    pool = pools(LK, c, T, [{ light: "candleTom", plan: TOM_FLAME, ...POOL_TOM }]);
    spill = pools(LK, c, T, [{ light: "candleTom", plan: FACE_SPILL, ...POOL_FACE }]);   // on the leaf + jamb, UNDER the face (the face is masked to the gap, so it may follow the leaf)
  }
  const body = o.mask === false ? `<rect width="${W}" height="${H}" fill="#0d0714"/>${f.svg}${f.fog}` : `${r.back}${r.inside}${beat === "eye" ? `${r.leaf}${spill}` : `${f.svg}${r.leaf}`}${f.fog}${people}${r.front}${pool}${beat === "eye" ? f.svg : ""}`;   // FABLE-CHECK 2: the face goes OVER Tom's pool (the pool turned the black sockets olive); it is masked to the gap, nothing of r.front crosses it in shot 1
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}<rect width="${W}" height="${H}" fill="#0c0a0c"/>${body}${LK.grade()}${LK.vignette()}${LK.grain(1 + Math.round(T * FPS))}</svg>`, f };
}
export function draw(t) {
  let i = TIMELINE.length - 1; while (i > 0 && t < TIMELINE[i].at - 1e-9) i--;
  const b = TIMELINE[i];
  return frame(b.id, Math.min(t - b.at, b.end - b.at - 1 / FPS)).svg;
}

// ------------------------------------------------------------------------------------------ the sheet
export const SHEET_T = { eye: [0, 0.4, 0.7, 2.4], slide: [0.3, 1.0, 1.4, 1.75], speak: [0.02, 0.36, 1.15, 1.45], up: [0.0, 0.5, 1.1, 1.45] };
export const PROOF_UP = { door: { crack: 1, swing: 0.68 }, st: { lit: 1 } }, PROOF_T = { eye: [0, 0.4, 0.7, 2.0], up: [0, 0.5, 0.9, 1.13] };
async function sheet(proofOnly = false) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
  const out = "/home/user/viral-engine/out/rawhead/creature";
  mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const shot = async (svg, w, h, file) => {
    const pg = await b.newPage({ viewport: { width: w, height: h } }), tmp = mkdtempSync(`${tmpdir()}/rhf-`) + "/p.html";
    writeFileSync(tmp, `<body style="margin:0;background:#000">${svg}</body>`); await pg.goto("file://" + tmp, { waitUntil: "load" });
    await pg.screenshot({ path: file, type: "jpeg", quality: 90 }); await pg.close();
  };
  const z = frame("eye", 0);
  console.log("frame 0: faceH", Math.round(z.f.faceH), "px, head box", JSON.stringify(z.f.box.map(Math.round)), "eyes", JSON.stringify(z.f.eyes.map((e) => e.map(Math.round))));
  await shot(z.svg, W, H, `${out}/face-f0.jpg`);
  await shot(z.svg.replace(`width="${W}" height="${H}"`, `width="360" height="640"`), 360, 640, `${out}/face-phone.jpg`);
  const z2 = frame("eye", 2.0); await shot(z2.svg, W, H, `${out}/face-f0-t2.jpg`);
  { const PW = 400, cellsP = [];
    for (const id of ["eye", "up"]) for (const t of PROOF_T[id]) {
      const fr = frame(id, t, id === "up" ? PROOF_UP : {}), bx = fr.f.box, zz = Math.max(bx[2] - bx[0], bx[3] - bx[1]) * 1.3, cx = (bx[0] + bx[2]) / 2, cy = (bx[1] + bx[3]) / 2, file = `${out}/face-beat-${id}-${t}.jpg`;
      await shot(fr.svg.replace(/viewBox="[^"]*"/, `viewBox="${cx - zz / 2} ${cy - zz / 2} ${zz} ${zz}"`).replace(`width="${W}" height="${H}"`, `width="${PW}" height="${PW}"`), PW, PW, file);
      cellsP.push(`<div style="display:inline-block;width:${PW}px;margin:0 2px 2px 0;color:#ddd;font:12px sans-serif"><img src="file://${file}" width="${PW}" height="${PW}" style="display:block">${id === "up" ? "turn up (proof view, door 40 cm)" : "eye turn"} t=${t} face ${Math.round(fr.f.faceH)}px k ${fr.f.k.toFixed(1)}</div>`);
    }
    await shot(`<div style="width:${4 * (PW + 2)}px;line-height:16px">${cellsP.join("")}</div>`, 4 * (PW + 2), 2 * (PW + 18), `${out}/face-beats.jpg`); }
  if (proofOnly) { await b.close(); console.log("proof written", out); return; }
  const CW = 290, CH = 516, OW = 280, SW = 4 * (CW + 2), cells = [], open = [];
  for (const { id } of TIMELINE) for (const t of SHEET_T[id]) {
    const fr = frame(id, t), file = `${out}/face-cell-${id}-${t}.jpg`;
    await shot(fr.svg.replace(`width="${W}" height="${H}"`, `width="${CW}" height="${CH}"`), CW, CH, file);
    cells.push(`<div style="display:inline-block;width:${CW}px;margin:0 2px 2px 0;color:#ddd;font:12px sans-serif"><img src="file://${file}" width="${CW}" height="${CH}" style="display:block">${id} t=${t} (shot ${RC.BEAT_SHOT[id]}) face ${Math.round(fr.f.faceH)}px</div>`);
    const op = frame(id, t, { mask: false }), bx = op.f.box, zz = Math.max(bx[2] - bx[0], bx[3] - bx[1]) * 1.45, cx = (bx[0] + bx[2]) / 2, cy = (bx[1] + bx[3]) / 2 + zz * 0.08, of = `${out}/face-open-${id}-${t}.jpg`;
    await shot(op.svg.replace(/viewBox="[^"]*"/, `viewBox="${cx - zz / 2} ${cy - zz / 2} ${zz} ${zz}"`).replace(`width="${W}" height="${H}"`, `width="${OW}" height="${OW}"`), OW, OW, of);
    open.push(`<div style="display:inline-block;width:${OW}px;margin:0 2px 2px 0;color:#ddd;font:12px sans-serif"><img src="file://${of}" width="${OW}" height="${OW}" style="display:block">open ${id} t=${t}</div>`);
  }
  await shot(`<div style="width:${4 * (OW + 2)}px;line-height:16px">${open.join("")}</div>`, 4 * (OW + 2), 4 * (OW + 18), `${out}/face-open-sheet.jpg`);
  await shot(`<div style="width:${SW}px;line-height:16px">${cells.join("")}</div>`, SW, 4 * (CH + 18), `${out}/face-sheet.jpg`);
  await b.close();
  TIMELINE.forEach(({ id }, i) => execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${out}/face-sheet.jpg`, "-vf", `crop=${SW}:${CH + 18}:0:${i * (CH + 18)}`, `${out}/face-row-${id}.jpg`]));
  console.log("sheets written", out);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await sheet(process.argv[2] === "proof");

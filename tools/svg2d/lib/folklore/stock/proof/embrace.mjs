// Folklore stock cast: the EMBRACE proof (K1, 11 Dec 2026): stock/embrace.mjs over its whole range at 12 fps, one shot per yaw:
// kneel -> clutch -> headUp -> stroke -> clutch (every phase start to end AND into the next), yaws 35 / -35 / 90 / 180 / overShoulder (close),
// then clutch -> walk (back view, small k) with her face on his chest and with her head on his shoulder. Plain wall + floor.
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/embrace.mjs      (also armcheck / legcheck / facecheck --every 0.1, contactcheck)
//   EMB_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/embrace.mjs [out.jpg]       -> the sheet
import { logSurface } from "../../../contacts.mjs";
import { resetIds } from "../stock.mjs";
import { actor } from "../actions.mjs";
import { preset } from "../presets.mjs";
import { embrace, drawEmbrace } from "../embrace.mjs";

export const W = 1080, H = 1920, FPS = 12, HEAD = "";
export const FLOOR = 1580;
const WALL = "#d9cfc0", FLOORC = "#b9a88f", GREY = "#6e655c";
const father = preset("man-woodcutter", { owner: "father" }), girl = preset("girl-palenight", { owner: "girl" });
const F = actor(father, { dir: 1 }), K = actor(girl, { dir: 1 });
const shadow = (x, k, w = 1.2) => `<ellipse cx="${x.toFixed(1)}" cy="${FLOOR}" rx="${(w * k).toFixed(1)}" ry="${(0.1 * k).toFixed(1)}" fill="#000" opacity="0.18"/>`;
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;

// a chain of phases: [phase, dur, opts]; the shot plays them one after another at the same yaw
const CHAIN = [["kneel", 1.8], ["clutch", 0.8], ["headUp", 0.4], ["clutch", 0.0], ["stroke", 2.2], ["clutch", 0.6]];
const SHOTS = [];
const K100 = 100;
const chainAt = (yaw, u, chain, extra = {}) => { let t0 = 0; for (const [ph, d, o2] of chain) { if (u < t0 + d || ph === chain.at(-1)[0] && d === chain.at(-1)[1]) return embrace(F, K, Math.max(0, u - t0), { phase: ph, yaw, ...extra, ...(o2 ?? {}) }); t0 += d; } };
for (const [id, yaw] of [["y35", 35], ["y-35", -35], ["y90", 90], ["y180", 180], ["yover", "overShoulder"]]) {
  const chain = CHAIN.filter((c) => c[1] > 0), dur = chain.reduce((a, c) => a + c[1], 0), k = yaw === "overShoulder" ? 150 : K100;
  SHOTS.push({ id: `emb.${id}`, dur: dur + 0.2, k, f: (u) => { const s = chainAt(yaw, Math.min(u, dur - 1e-6), chain); return shadow(540, k) + drawEmbrace(father, girl, s, { x: 540, y: yaw === "overShoulder" ? FLOOR + 250 : FLOOR, k, center: true }); } });
}
export const TIMELINE = []; let t0 = 0;
for (const s of SHOTS) { s.at = t0; s.end = t0 + s.dur; TIMELINE.push({ id: s.id, at: +t0.toFixed(3), end: +s.end.toFixed(3) }); t0 += s.dur; }
export const DUR = +t0.toFixed(3);
export const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);

export function draw(t) {
  resetIds();
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  const sh = shotAt(t), u = Math.min(sh.dur - 1e-6, t - sh.at);
  const bg = `<rect width="${W}" height="${H}" fill="${WALL}"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${FLOORC}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bg}${sh.f(u)}${label(sh.id, 540, 90, 34)}</svg>`;
}

if (process.env.EMB_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os"), { dirname } = await import("node:path");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/jorogumo/sheets/embrace.jpg";
  // sheet: one row per yaw, columns = phase frames (t in the shot, s)
  const COLS = [["kneel 0", 0.0], ["kneel 1.0", 1.0], ["clutch", 2.2], ["headUp 0.2", 2.8], ["headUp end", 3.1], ["stroke 0.9", 3.9], ["stroke 1.5", 4.5], ["end", 5.6]];
  const CW = 150, CH = 200, { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
  const dir = mkdtempSync(`${tmpdir()}/emb-`);
  let cells = "";
  for (let r = 0; r < SHOTS.length; r++) for (let c = 0; c < COLS.length; c++) {
    const sh = SHOTS[r], t = sh.at + Math.min(COLS[c][1], sh.dur - 0.05);
    writeFileSync(`${dir}/f.html`, `<body style="margin:0">${draw(t)}</body>`); await pg.goto(`file://${dir}/f.html`, { waitUntil: "load" });
    const img = (await pg.screenshot({ type: "jpeg", quality: 88 })).toString("base64"), w = sh.k === 150 ? 380 : 420, cy = sh.k === 150 ? FLOOR + 250 - 900 : FLOOR - 640, sc = CW / w;
    cells += `<div style="position:absolute;left:${c * CW}px;top:${r * CH}px;width:${CW}px;height:${CH}px;overflow:hidden;outline:1px solid #888"><img src="data:image/jpeg;base64,${img}" style="position:absolute;width:${W * sc}px;left:${-(540 - w / 2) * sc}px;top:${-cy * sc}px"></div>`;
  }
  const pg2 = await b.newPage({ viewport: { width: COLS.length * CW, height: SHOTS.length * CH } });
  writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:${WALL}">${cells}</body>`);
  await pg2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); mkdirSync(dirname(out), { recursive: true });
  await pg2.screenshot({ path: out, type: "jpeg", quality: 90 }); console.log(out); await b.close();
}

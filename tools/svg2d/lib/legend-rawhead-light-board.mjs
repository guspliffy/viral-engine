// Rawhead light board (B4): proof sheet of the look. node tools/svg2d/lib/legend-rawhead-light-board.mjs [outdir = out/rawhead/light]
//   rows   one per mood (night fire / candle, warm evening, grey morning) x columns threat 0 / 0.5 / 1 / "own" (the state default of that mood):
//          the 32 section-3 colour swatches + a strip with that mood's light source painted on the wall colour, grade over the cell
//   bottom three candle positions (plan points near / mid / far) through pools() with a LOCAL STUB camera (B1's cam() is not required)
// Writes sheet.png + sheet.jpg (1200 px wide), then runs lumCheck on the PNG. Deterministic.
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { LK, LT, pools, lumCheck, STATE } from "./legend-rawhead-look.mjs";

const outDir = process.argv[2] ?? "out/rawhead/light";
// stub camera (the Adze camera(): yaw 0 = east, 90 = south, pitch + down), the cell is the "frame"
function camera(v) {
  const th = v.yaw * Math.PI / 180, pi = (v.pitch || 0) * Math.PI / 180, C = v.C, F = v.F;
  const f = [Math.cos(th) * Math.cos(pi), Math.sin(th) * Math.cos(pi), -Math.sin(pi)], r = [-Math.sin(th), Math.cos(th), 0];
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], rel = (P) => [P[0] - C[0], P[1] - C[1], P[2] - C[2]];
  const depth = (P) => dot(rel(P), f);
  const project = (P) => { const d = rel(P), z = Math.max(1, dot(d, f)); return { x: v.cx + F * dot(d, r) / z, y: v.cy - F * dot(d, u) / z, s: F / z, z }; };
  return { project, depth, F, C, v };
}
const KEYS = ["wash", "washT", "rubble", "soot", "beam", "beamT", "boards", "flag", "flagJ", "stair", "stairT", "crack", "plank", "plankT", "bone", "boneT",
  "dresser", "dresserT", "plateW", "plateB", "jug", "jugT", "jugBand", "shawl", "quilt1", "quilt2", "quilt3", "iron", "herb", "tomSkin", "grannyTop", "rhSkin"];
const MOODS = [
  { name: "night fire / candle", t: 35, own: STATE.NIGHT, lights: [["glowFire", "fire", 0.34, 0.5, 70], ["glowCandle", "candleGran", 0.74, 0.5, 52]] },
  { name: "evening", t: 14, own: STATE.EVE, lights: [["eveLight", "windowEve", 0.5, 0.5, 78]] },
  { name: "grey morning", t: 76, own: STATE.MORN, lights: [["mornLight", "windowMorn", 0.5, 0.5, 78]] },
];
const COLS = [["0", 0], ["0.5", 0.5], ["1", 1], ["own", null]];
const CW = 268, GX = 8, X0 = 84, SW = 32, SH = 32, STRIP = 54;
let svg = "", y = 22;
svg += `<text x="10" y="16" font-size="13" fill="#ddd" font-family="monospace">Rawhead light board: mood x threat (swatch = LK.M key at that threat; strip = the light source on wall + grade)</text>`;
for (const m of MOODS) {
  svg += `<text x="6" y="${y + 44}" font-size="10" fill="#eee" font-family="monospace">${m.name.split(" / ")[0]}</text>${m.name.includes("/") ? `<text x="6" y="${y + 58}" font-size="10" fill="#eee" font-family="monospace">/ ${m.name.split(" / ")[1]}</text>` : ""}`;
  COLS.forEach(([lab, th0], ci) => {
    const th = th0 ?? m.own, x = X0 + ci * (CW + GX), CH = SH * 4 + STRIP;
    LK.mood(th);
    let c = `<rect width="${CW}" height="${CH}" fill="${LK.M.wash}"/>`;
    KEYS.forEach((k, i) => { c += `<rect x="${(i % 8) * SW}" y="${Math.floor(i / 8) * SH}" width="${SW}" height="${SH}" fill="${LK.M[k]}"/>`; });
    // the light on the wall: strip under the swatches (wall = wash, floor line = flag)
    c += `<rect y="${SH * 4}" width="${CW}" height="${STRIP}" fill="${LK.M.wash}"/><rect y="${SH * 4 + STRIP - 12}" width="${CW}" height="12" fill="${LK.M.flag}"/>`;
    for (const [col, name, fx, fy, R] of m.lights) {
      const lv = LT.level(name, m.t);
      c += LK.lightBlobs(CW * fx, SH * 4 + STRIP * fy, [R, R * 0.68, R * 0.32], LK.M[col], (col === "eveLight" || col === "mornLight" ? [0.112, 0.192, 0.32] : [0.2, 0.35, 0.55]).map((a) => a * lv), 5, 0.5);
    }
    c += LK.grade().replace(/width="1080" height="1920"/, `width="${CW}" height="${CH}"`);
    c += `<text x="4" y="${SH * 4 + 11}" font-size="10" fill="#fff" stroke="#000" stroke-width="2" paint-order="stroke" font-family="monospace">threat ${lab === "own" ? m.own : lab}</text>`;
    svg += `<svg x="${x}" y="${y}" width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}" overflow="hidden">${c}</svg>`;
  });
  y += SH * 4 + STRIP + 10;
}
// pools at 3 candle positions (stub camera looks north at the wall y = 0; threat 0.6 = the hook)
y += 6; svg += `<text x="10" y="${y}" font-size="12" fill="#ddd" font-family="monospace">pools(): candleTom at 3 plan positions (near-left, mid, far-right), threat 0.6, t = 5 s, + fire 0.7 right edge</text>`; y += 6;
const PW = 380, PH = 300, PL = [[205, 80, 110], [260, 40, 140], [370, 20, 90]];
PL.forEach((pl, i) => {
  LK.mood(0.6);
  const cam = camera({ C: [260, 260, 100], yaw: -90, pitch: 0, F: 380, cx: PW / 2, cy: PH * 0.5 });
  let c = `<rect width="${PW}" height="${PH}" fill="${LK.M.wash}"/><rect y="${PH * 0.62}" width="${PW}" height="${PH}" fill="${LK.M.flag}"/><rect x="${PW * 0.08}" y="${PH * 0.2}" width="${PW * 0.18}" height="${PH * 0.42}" fill="${LK.M.beam}"/><rect x="${PW * 0.7}" y="${PH * 0.35}" width="${PW * 0.22}" height="${PH * 0.27}" fill="${LK.M.dresser}"/>`;
  c += pools(LK, cam, 5, [{ light: "candleTom", plan: pl, seed: 3 + i }, ...(i === 2 ? [{ light: "fire", plan: [470, 10, 60] }] : [])]);
  const q = cam.project(pl); c += `<path d="M${q.x},${q.y - 9} q4,5 0,9 q-4,-4 0,-9z" fill="${LK.M.flame}"/>`;
  c += LK.grade().replace(/width="1080" height="1920"/, `width="${PW}" height="${PH}"`) + `<text x="4" y="12" font-size="10" fill="#fff" stroke="#000" stroke-width="2" paint-order="stroke" font-family="monospace">plan ${pl.join(", ")}</text>`;
  svg += `<svg x="${6 + i * (PW + 6)}" y="${y}" width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}" overflow="hidden">${c}</svg>`;
});
y += PH + 8;
const full = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${y}" viewBox="0 0 1200 ${y}"><rect width="1200" height="${y}" fill="#16131c"/>${svg}</svg>`;
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/sheet.svg`, full);
const { chromium } = createRequire(fileURLToPath(import.meta.url))("playwright");
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: y } });
await p.setContent(`<html><body style="margin:0">${full}</body></html>`);
await p.screenshot({ path: `${outDir}/sheet.png`, clip: { x: 0, y: 0, width: 1200, height: y } }); await b.close();
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${outDir}/sheet.png`, "-q:v", "3", `${outDir}/sheet.jpg`]);
const r = await lumCheck(`${outDir}/sheet.png`);
console.log(`sheet ${outDir}/sheet.jpg (1200 x ${y}); lumCheck on the sheet: mean Y ${r.meanY} %, near-black ${r.nearBlack} %`);

// Krampus legend: design sheets for THE KRAMPUS creature lib (tools/svg2d/lib/legend-krampus-beast.mjs, prefix KB). One browser, one pass, deterministic.
//   node storyboards/series/legend/krampus/kb-sheets.mjs [outDir] [version]
// writes creature-turnaround-vN.jpg, creature-poses-vN.jpg, creature-face-vN.jpg, creature-headturn-strip-vN.jpg (shot 27, 12 fps),
// creature-phone-vN.jpg (360 x 640 cells) and frame0-full-vN.png (sheet B composition at 1080 x 1920 with KS.cutaway); prints the stance
// measurements against the spec table. Imported (armcheck / headcheck): exports draw(t) + TIMELINE and renders nothing.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import * as KB from "../../../../tools/svg2d/lib/legend-krampus-beast.mjs";
import * as K from "../../../../tools/svg2d/lib/legend-krampus-sets.mjs";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
// shot 27: headYaw 0 to 180 in 1.2 s at an even speed (160 deg in 1.0 s), the last 20 deg slower
export const turn27 = (t) => { const u = cl(t / 1.2), a = 1 / 1.2; return u < a ? 160 * (u / a) : 160 + 20 * (1 - Math.pow(1 - (u - a) / (1 - a), 2)); };
// shot 16: headYaw 0 to 160 in 2 s, hold 1 s
export const turn16 = (t) => 160 * (t < 0 ? 0 : t > 2 ? 1 : (t / 2) * (t / 2) * (3 - 2 * t / 2));
// shot 35: speak, then smile 0 to 1 in 0.5 s
export const smile35 = (t) => cl((t - 1.2) / 0.5);

// the shots the creature is drawn in (also the board for armcheck / headcheck)
const SHOTS = [
  { id: "20", at: 0, end: 1.5, st: () => ({ pose: "stoop", view: "back", gait: null }), k: 1.9 },
  { id: "21", at: 1.5, end: 3, st: (t) => ({ pose: "stoop", view: "side", jaw: 0.1, light: "hall", nostril: 0.6 }), k: 2 },
  { id: "16", at: 3, end: 6, st: (t) => ({ pose: "lane", view: "back", headYaw: turn16(t - 3), light: "moon" }), k: 1.5 },
  { id: "27", at: 6, end: 7.4, st: (t) => ({ pose: "stoop", yaw: -145, headYaw: turn27(t - 6), light: "hall" }), k: 1.9 },
  { id: "28", at: 7.4, end: 8.6, st: (t) => ({ pose: "run", view: "front", gait: ((t - 7.4) / 0.7) % 1, jaw: 0.8, tongue: 1.2 }), k: 2 },
  { id: "30", at: 8.6, end: 9.6, st: () => ({ pose: "stoop", yaw: 25, hl: [95, 150, 30], headLift: -8, jaw: 0.4, snarl: 0.5, light: "snow" }), k: 1.9 },
  { id: "33", at: 9.6, end: 11.6, st: (t) => ({ pose: "crouch", view: "front", speak: t < 10.8 ? 0.7 : 0, smile: smile35(t - 9.6), light: "snow" }), k: 2.4 },
  { id: "1", at: 11.6, end: 13.4, st: () => ({ pose: "climb", view: "sideL", light: "hall", key: [-0.9, 0.25] }), k: 3.5 },
];
export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: s.at, end: s.end }));
export function draw(t) {
  KB.resetIds();
  const sh = SHOTS.find((s) => t >= s.at && t <= s.end) || SHOTS[0];
  return KB.krampus({ x: 540, y: 1700, k: sh.k, ...sh.st(t), steam: 1 }, t).svg;
}


async function main() {
  const require = createRequire(new URL("../../../../package.json", import.meta.url));
  const { chromium } = require("playwright");
  const OUT = process.argv[2] || "/mnt/project-files/videos/folklore-legend/krampus/design", V = process.argv[3] || "v1";
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const txt = (x, y, s, sz = 15, w = 400, fill = "#2a2238") => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" font-weight="${w}" fill="${fill}">${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`;
  const BG = `<defs><linearGradient id="kbbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1650"/><stop offset="0.7" stop-color="#4a2f7a"/><stop offset="1" stop-color="#5c4090"/></linearGradient></defs>`;
  async function shot(inner, w, h, file) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.setContent(`<body style="margin:0;background:#15101f"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${K.defs()}${BG}${inner}</svg></body>`);
    writeFileSync(file, await page.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })); await page.close();
  }
  const jpg = (png, out) => execFileSync("convert", [png, "-quality", "90", out]);
  const cell = (x, y, w, h, inner, bg = "url(#kbbg)", floor = null) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden"><rect width="${w}" height="${h}" fill="${bg}"/>${floor != null ? `<rect y="${floor}" width="${w}" height="${h - floor}" fill="#6a56a0" opacity="0.5"/>` : ""}${inner}</svg>`;
  const GAP = 12, LAB = 40;
  const kr = (st, t = 1.0) => KB.krampus({ steam: 1, ...st }, t);

  // ---------- 1. turnaround (lane walk: front, 3/4, side, back) + hall stoop + stalk + crouch
  {
    const CW = 480, CH = 640, cols = 4;
    const items = [
      ["lane walk - FRONT", { pose: "lane", view: "front", k: 2.0, dx: 0 }], ["lane walk - TRUE 3/4", { pose: "lane", view: "3q", k: 2.0, dx: 20 }],
      ["lane walk - SIDE", { pose: "lane", view: "side", k: 2.0, dx: 30 }], ["lane walk - BACK (no head)", { pose: "lane", view: "back", k: 2.0, dx: 0 }],
      ["hall stoop - SIDE", { pose: "stoop", view: "side", k: 2.4, dx: 70 }], ["stalk - SIDE", { pose: "stalk", view: "side", k: 2.4, dx: 60, gait: 0.1 }],
      ["crouch - FRONT", { pose: "crouch", view: "front", k: 2.6, dx: 0, chainTo: [150, 20] }], ["crouch - 3/4 front", { pose: "crouch", view: "3q", k: 2.6, dx: -30, chainTo: [140, 40] }],
    ];
    K.resetIds(); KB.resetIds();
    const w = GAP + cols * (CW + GAP), h = GAP + 2 * (CH + GAP + LAB);
    let b = `<rect width="${w}" height="${h}" fill="#ece4f2"/>`;
    items.forEach(([lab, o], i) => { const x = GAP + (i % cols) * (CW + GAP), y = GAP + Math.floor(i / cols) * (CH + GAP + LAB), { dx, ...st } = o;
      b += cell(x, y, CW, CH, kr({ x: CW / 2 - (dx || 0) * st.k + (dx ? 0 : 0), y: CH - 50, light: "moon", chainLen: 200, ...st }).svg, "url(#kbbg)", CH - 50) + txt(x, y + CH + 22, lab + `  (k ${st.k} px/cm)`, 14, 700); });
    await shot(b, w, h, `${OUT}/creature-turnaround-${V}.png`); jpg(`${OUT}/creature-turnaround-${V}.png`, `${OUT}/creature-turnaround-${V}.jpg`);
  }
  // ---------- 2. poses
  {
    const CW = 420, CH = 660, cols = 5;
    const items = [
      ["stalk (shots 32): hump 62, diagonal pairs", { pose: "stalk", view: "3q", k: 2.2, gait: 0.15, dx: 55 }],
      ["run (28, 30, 31): rear 0.2, jaw 0.8", { pose: "run", view: "front", k: 2.2, gait: 0.3, jaw: 0.8, tongue: 1.2, dx: 0 }],
      ["hall stoop back (20)", { pose: "stoop", view: "back", k: 2.0, dx: 0 }],
      ["hall stoop profile (21)", { pose: "stoop", view: "side", k: 2.0, dx: 50, jaw: 0.15, nostril: 0.8 }],
      ["lane walk, back, head 160 (16)", { pose: "lane", view: "3qB", k: 1.6, headYaw: 160, dx: 0 }],
      ["climb (1)", { pose: "climb", view: "sideL", k: 3.0, dx: 0, climbPlace: 1 }],
      ["lunge (30)", { pose: "stoop", yaw: 25, k: 1.9, hl: [95, 150, 30], headLift: -8, jaw: 0.4, snarl: 0.5, dx: 20, chainTo: [200, 40, 60] }],
      ["frozen at the chain (41)", { pose: "lane", view: "front", k: 1.6, dx: 0, eyeGlow: 1.3, steam: 1 }],
      ["crouch in snow (33-37)", { pose: "crouch", view: "front", k: 2.4, dx: 0, light: "snow", chainTo: [150, 10] }],
      ["smile (35): crouch 3/4, smile 1", { pose: "crouch", view: "3q", k: 2.4, smile: 1, light: "snow", dx: -20, chainTo: [140, 30] }],
    ];
    K.resetIds(); KB.resetIds();
    const w = GAP + cols * (CW + GAP), h = GAP + 2 * (CH + GAP + LAB);
    let b = `<rect width="${w}" height="${h}" fill="#ece4f2"/>`;
    items.forEach(([lab, o], i) => { const x = GAP + (i % cols) * (CW + GAP), y = GAP + Math.floor(i / cols) * (CH + GAP + LAB), { dx, climbPlace, ...st } = o; const k = st.k;
      b += cell(x, y, CW, CH, climbPlace ? `<g transform="translate(${-380 * 0.8},${-540 * 0.8}) scale(0.8)">${frame0Inner(1.0)}</g>` : kr({ x: CW / 2 - (dx || 0) * k, y: CH - 50, light: "moon", chainLen: 200, ...st }).svg, "url(#kbbg)", climbPlace ? null : CH - 50) + txt(x, y + CH + 22, lab, 14, 700); });
    await shot(b, w, h, `${OUT}/creature-poses-${V}.png`); jpg(`${OUT}/creature-poses-${V}.png`, `${OUT}/creature-poses-${V}.jpg`);
  }
  // ---------- 3. face: profile / 3-4 / front x mouth states (head alone, 40 cm = ~300 px)
  {
    const CW = 340, CH = 340, cols = 6;
    const states = [["closed", {}], ["jaw 0.5", { jaw: 0.5 }], ["jaw 1 (gape 12)", { jaw: 1 }], ["snarl 0.8", { snarl: 0.8, jaw: 0.1 }], ["speak (o) 0.8", { speak: 0.8, speakShape: "o" }], ["smile 1 (35)", { smile: 1 }]];
    const rows = [["PROFILE", { view: "side", k: 7.2 }], ["TRUE 3/4", { view: "3q", k: 7.2 }], ["FRONT (pitch 70)", { view: "front", k: 7.2 }]];
    K.resetIds(); KB.resetIds();
    const w = GAP + cols * (CW + GAP), h = GAP + rows.length * (CH + GAP + LAB);
    let b = `<rect width="${w}" height="${h}" fill="#ece4f2"/>`;
    rows.forEach(([rl, ro], r) => states.forEach(([sl, ss], c) => { const x = GAP + c * (CW + GAP), y = GAP + r * (CH + GAP + LAB);
      b += cell(x, y, CW, CH, KB.head({ x: CW / 2 + (ro.view === "front" ? 0 : 18), y: CH / 2 + (ro.view === "front" ? 20 : 0), light: "hall", ...ro, ...ss }, 1.0).svg, "#4a2f7a") + txt(x, y + CH + 22, `${rl} - ${sl}`, 13, 700); }));
    await shot(b, w, h, `${OUT}/creature-face-${V}.png`); jpg(`${OUT}/creature-face-${V}.png`, `${OUT}/creature-face-${V}.jpg`);
  }
  // ---------- 4. head-turn strip (shot 27): from behind in 3/4, headYaw 0..180 in 1.2 s at 12 fps (16 states, body fixed)
  {
    const CW = 300, CH = 440, cols = 8, ts = Array.from({ length: 15 }, (_, i) => i / 12).concat([1.2]);
    K.resetIds(); KB.resetIds();
    const rows = Math.ceil(ts.length / cols), w = GAP + cols * (CW + GAP), h = GAP + rows * (CH + GAP + 22);
    let b = `<rect width="${w}" height="${h}" fill="#ece4f2"/>`;
    ts.forEach((t, i) => { const x = GAP + (i % cols) * (CW + GAP), y = GAP + Math.floor(i / cols) * (CH + GAP + 22), yaw = turn27(t);
      b += cell(x, y, CW, CH, kr({ x: CW / 2 + 30, y: CH - 12, k: 1.62, pose: "stoop", yaw: -145, headYaw: yaw, light: "hall", chainLen: 120, steam: 0 }, 1.0).svg, "url(#kbbg)", CH - 12) + txt(x, y + CH + 16, `f${i} t ${t.toFixed(2)} s  headYaw ${yaw.toFixed(0)}`, 12, 700); });
    await shot(b, w, h, `${OUT}/creature-headturn-strip-${V}.png`); jpg(`${OUT}/creature-headturn-strip-${V}.png`, `${OUT}/creature-headturn-strip-${V}.jpg`);
  }
  // ---------- 5. phone cells (360 x 640): the creature at its shot scale on the sets' backgrounds
  {
    const CW = 360, CH = 640, S0 = CW / 1080;
    const set1 = (fn, cam, st) => { K.resetIds(); return fn(cam, 1.0, st).svg; };
    const frame = (inner) => `<svg width="${CW}" height="${CH}" viewBox="0 0 1080 1920" overflow="hidden"><rect width="1080" height="1920" fill="#000"/>${inner}${K.vignette(0.3)}${K.grade()}</svg>`;
    const cells = [];
    cells.push(["1 climb", frame(frame0Inner(1.0, false))]);
    { K.resetIds(); KB.resetIds(); const bg = K.windowLane(K.CAM.windowLane, 1.0, { ph: 0 }).svg; cells.push(["9/14 lane walk, small", frame(bg + kr({ x: 700, y: 1060, k: 0.95, pose: "lane", view: "3q", light: "moon", gait: 0.2, chain: 1, chainLen: 200, steam: 1 }).svg)]); }
    { K.resetIds(); KB.resetIds(); const bg = K.hall(K.CAM.hall, 1.0, { state: "night", kr: 0 }).svg; cells.push(["20 hall stoop back", frame(bg + kr({ x: 540, y: 1429, k: 3.6, pose: "stoop", view: "back", light: "hall" }).svg)]); }
    { K.resetIds(); KB.resetIds(); const bg = K.hall(K.CAM.hall, 1.0, { state: "night", kr: 0 }).svg; cells.push(["21 profile, head 40 %", frame(bg + kr({ x: 330, y: 1500, k: 5.6, pose: "stoop", view: "side", light: "hall", jaw: 0.2, nostril: 0.8, chainLen: 120 }).svg)]); }
    { K.resetIds(); KB.resetIds(); const bg = K.hall(K.CAM.hall, 1.0, { state: "night", kr: 0 }).svg; cells.push(["27 headYaw 180", frame(bg + kr({ x: 540, y: 1429, k: 3.6, pose: "stoop", yaw: -145, headYaw: 180, light: "hall", steam: 0, chainLen: 100 }).svg)]); }
    { K.resetIds(); KB.resetIds(); const bg = K.frontStep(K.CAM.frontStep, 1.0, { ph: 0, resi: 0 }).svg; cells.push(["33 crouch", frame(bg + kr({ x: 740, y: 1650, k: 2.6, pose: "crouch", view: "front", light: "snow", chainTo: [-130, 20], chainLen: 400 }).svg)]); }
    const w = GAP + cells.length * (CW + GAP), h = GAP + CH + GAP;
    let b = `<rect width="${w}" height="${h}" fill="#15101f"/>`; cells.forEach(([lab, svg], i) => { b += `<g transform="translate(${GAP + i * (CW + GAP)},${GAP})">${svg}</g>`; });
    await shot(b, w, h, `${OUT}/creature-phone-${V}.png`); jpg(`${OUT}/creature-phone-${V}.png`, `${OUT}/creature-phone-${V}.jpg`);
  }
  // ---------- 6. frame 0 at 1080 x 1920 (sheet B composition, DESIGN-PEOPLE section 10 note 1)
  { await shot(frame0Inner(0, true) + K.vignette(0.3) + K.grade(), 1080, 1920, `${OUT}/frame0-full-${V}.png`); }
  await browser.close();
  // ---------- stance measurements against the spec table
  const rows = [["stalk (rear 0)", { pose: "stalk" }, "hump 62, hip 38, crown 42, nose 25, horn tips 75, rim 82"], ["run (0.2)", { pose: "run" }, "hump 95, hip 70, crown 75, nose 55"], ["hall stoop (0.5)", { pose: "stoop" }, "hump 180, rim 189, crown 158, nose 142, horn tops 212, hip 103, knee 74, elbow 74, hock 38, claw tips 8"],
    ["lane walk (0.8)", { pose: "lane" }, "hump 214, crown 190, nose 171, horn tops 252, claw tips 15"], ["climb", { pose: "climb" }, "hip 5, nose 45, crown 62, hump 82, rim 100, horn tops 115"], ["crouch", { pose: "crouch" }, "hip 45, hump 137, crown 118, nose 81, horn tips 159, rim 165"]];
  console.log("MEASURED vs SPEC (cm):");
  for (const [n, st, spec] of rows) console.log(" ", n.padEnd(16), JSON.stringify(KB.measure(st)), "\n    spec:", spec);
}

// ---- frame 0 helpers: the stairs (set px) -> creature-local cm. Landing edge (650, 922) = local origin, the creature climbs to screen-left.
const SX = 650, SY = 922, DX = 27.1, DY = 50.15, K0 = 3.5;
function stairChain(k, px0 = 0, py0 = 0) {
  return (ring) => {
    const out = [], toLocal = (x, y) => [-(x - SX) / k, -(y - SY) / k, 0], rx = ring[0], rpx = SX - rx * k;
    let j = Math.max(0, Math.min(12, Math.floor((rpx - SX) / DX)));
    if (rpx < SX) out.push([rx, 0, 0], toLocal(SX - 2, SY - 2)); else out.push([rx, toLocal(0, SY + (j + 1) * DY - 3)[1], 0]);
    for (let i = (rpx < SX ? 0 : j); i < 13; i++) { const x0 = SX + i * DX, y0 = SY + (i + 1) * DY; out.push(toLocal(x0 + 0.5 * DX, y0 - 4), toLocal(x0 + 0.95 * DX, y0 - 4)); }
    out.push(toLocal(SX + 13 * DX + 4, SY + 13 * DY - 4));
    return out;
  };
}
// remove the sets lib's placeholder chain (drawn even with kr 0): the balanced <g transform="translate(0,0) scale(3.4)"> group
function stripSetChain(svg) {
  const tag = `<g transform="translate(0,0) scale(3.4)">`, a = svg.indexOf(tag); if (a < 0) return svg;
  let depth = 0, i = a; const re = /<g\b|<\/g>/g; re.lastIndex = a; let m;
  while ((m = re.exec(svg))) { depth += m[0] === "</g>" ? -1 : 1; if (depth === 0) { i = m.index + 4; break; } }
  return svg.slice(0, a) + svg.slice(i);
}
function frame0Inner(t, full) {
  K.resetIds(); KB.resetIds();
  const set = K.cutaway(K.CAM.cutaway, 0, { kr: 0, resi: 1 });
  const body = stripSetChain(set.svg);
  const cam = K.CAM.cutaway, k = K0, X = 540 + (SX - cam.x), Y = 960 + (SY - cam.y);   // landing edge on screen (cam z 1)
  const c = KB.krampus({ x: X, y: Y, k, pose: "climb", view: "sideL", light: "hall", key: [-0.9, 0.25], stairs: { rise: DY / k, run: DX / k, rail: 122 / k }, chainVia: stairChain(k), steam: 1, chainRing: 1 }, t);
  return body + c.svg;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();

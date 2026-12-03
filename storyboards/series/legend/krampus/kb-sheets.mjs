// Krampus legend: design sheets for THE KRAMPUS creature lib (tools/svg2d/lib/legend-krampus-beast.mjs, prefix KB). One browser, one pass, deterministic.
//   node storyboards/series/legend/krampus/kb-sheets.mjs [outDir] [version]
// writes creature-turnaround-vN, creature-poses-vN, creature-face-vN, creature-headturn-strip-vN (shot 27, 12 fps), creature-phone-vN (360 x 640
// cells), creature-props-vN (the props this lib owns, FABLE item 10) and creature-frame0-vN (frame 0 at 1080 x 1920 with KS.cutaway) as .png + .jpg;
// prints the stance measurements against the spec table, the frame-0 numbers (FABLE 9) and the head-turn horn check (FABLE 8: no change over 8 %
// of horn length between two frames at 30 fps). Imported (armcheck / headcheck): exports draw(t) + TIMELINE and renders nothing.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import * as KB from "../../../../tools/svg2d/lib/legend-krampus-beast.mjs";
import * as K from "../../../../tools/svg2d/lib/legend-krampus-sets.mjs";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// shot 27: headYaw 0 to 180 in 1.2 s at an even speed (160 deg in 1.0 s), the last 20 deg slower
export const turn27 = (t) => { const u = cl(t / 1.2), a = 1 / 1.2; return u < a ? 160 * (u / a) : 160 + 20 * (1 - Math.pow(1 - (u - a) / (1 - a), 2)); };
// shot 16: headYaw 0 to 160 in 2 s, hold 1 s
export const turn16 = (t) => 160 * (t < 0 ? 0 : t > 2 ? 1 : (t / 2) * (t / 2) * (3 - 2 * t / 2));
// shot 35: speak, then smile 0 to 1 in 0.5 s
export const smile35 = (t) => cl((t - 1.2) / 0.5);

// the shots the creature is drawn in (also the board for armcheck / headcheck)
const SHOTS = [
  { id: "20", at: 0, end: 1.5, st: () => ({ pose: "stoop", view: "back" }), k: 1.9 },
  { id: "21", at: 1.5, end: 3, st: () => ({ pose: "stoop", view: "side", jaw: 0.1, light: "hall", nostril: 0.6 }), k: 2 },
  { id: "16", at: 3, end: 6, st: (t) => ({ pose: "lane", view: "back", headYaw: turn16(t - 3), light: "moon" }), k: 1.5 },
  { id: "27", at: 6, end: 7.4, st: (t) => ({ pose: "stoop", yaw: -145, headYaw: turn27(t - 6), light: "hall" }), k: 1.9 },
  { id: "28", at: 7.4, end: 8.6, st: (t) => ({ pose: "run", yaw: 30, gait: ((t - 7.4) / 0.7) % 1, jaw: 0.8, tongue: 1.2 }), k: 2 },
  { id: "30", at: 8.6, end: 9.6, st: () => ({ pose: "stoop", yaw: 25, hl: [95, 150, 30], handL: "reach", headLift: -8, jaw: 0.4, snarl: 0.5, light: "snow" }), k: 1.9 },
  { id: "33", at: 9.6, end: 11.6, st: (t) => ({ pose: "crouch", view: "3q", speak: t < 10.8 ? 0.7 : 0, smile: smile35(t - 9.6), light: "snow", chainTo: [150, 40] }), k: 2.4 },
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
  const OUT = process.argv[2] || "/mnt/project-files/videos/folklore-legend/krampus/design", V = process.argv[3] || "v2";
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const txt = (x, y, s, sz = 15, w = 400, fill = "#2a2238") => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" font-weight="${w}" fill="${fill}">${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`;
  const BG = `<defs><linearGradient id="kbbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1650"/><stop offset="0.7" stop-color="#4a2f7a"/><stop offset="1" stop-color="#5c4090"/></linearGradient></defs>`;
  async function shot(inner, w, h, file) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.setContent(`<body style="margin:0;background:#15101f"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${K.defs()}${BG}${inner}</svg></body>`);
    writeFileSync(file, await page.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })); await page.close();
  }
  const save = async (inner, w, h, name) => { await shot(inner, w, h, `${OUT}/${name}-${V}.png`); execFileSync("convert", [`${OUT}/${name}-${V}.png`, "-quality", "90", `${OUT}/${name}-${V}.jpg`]); };
  const cell = (x, y, w, h, inner, bg = "url(#kbbg)", floor = null) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden"><rect width="${w}" height="${h}" fill="${bg}"/>${floor != null ? `<rect y="${floor}" width="${w}" height="${h - floor}" fill="#6a56a0" opacity="0.5"/>` : ""}${inner}</svg>`;
  const GAP = 12, LAB = 40;
  const kr = (st, t = 1.0) => KB.krampus({ steam: 1, ...st }, t);
  const grid = async (name, items, CW, CH, cols, render) => {
    K.resetIds(); KB.resetIds();
    const rows = Math.ceil(items.length / cols), w = GAP + cols * (CW + GAP), h = GAP + rows * (CH + GAP + LAB);
    let b = `<rect width="${w}" height="${h}" fill="#ece4f2"/>`;
    items.forEach((it, i) => { const x = GAP + (i % cols) * (CW + GAP), y = GAP + Math.floor(i / cols) * (CH + GAP + LAB); b += render(it, x, y) ; });
    await save(b, w, h, name);
  };

  // ---------- 1. turnaround (sheet A top row = lane walk: front, 3/4, side, back) + hall stoop + stalk + crouch front / 3-4
  {
    const items = [
      ["lane walk - FRONT", { pose: "lane", view: "front", k: 2.0, dx: 0 }], ["lane walk - TRUE 3/4", { pose: "lane", view: "3q", k: 2.0, dx: 25 }],
      ["lane walk - SIDE", { pose: "lane", view: "side", k: 2.0, dx: 30 }], ["lane walk - BACK (no head)", { pose: "lane", view: "back", k: 2.0, dx: 0 }],
      ["hall stoop - SIDE", { pose: "stoop", view: "side", k: 2.2, dx: 40 }], ["stalk - SIDE", { pose: "stalk", view: "side", k: 2.0, dx: 55, gait: 0.1 }],
      ["crouch - FRONT", { pose: "crouch", view: "front", k: 2.4, dx: 0, chainTo: [150, 20] }], ["crouch - 3/4 front", { pose: "crouch", view: "3q", k: 2.4, dx: 10, chainTo: [140, 40] }],
    ];
    await grid("creature-turnaround", items, 480, 640, 4, ([lab, o], x, y) => { const { dx, ...st } = o; return cell(x, y, 480, 640, kr({ x: 240 - (dx || 0) * st.k, y: 590, light: "moon", chainLen: 220, ...st }).svg, "url(#kbbg)", 590) + txt(x, y + 662, lab + `  (k ${st.k} px/cm)`, 14, 700); });
  }
  // ---------- 2. poses: every stance; 33-37 crouch in snow 3/4 facing camera with the face visible
  {
    const items = [
      ["stalk (32): hump 62, elbows back, hands 70 ahead", { pose: "stalk", view: "side", k: 1.9, gait: 0.15, dx: 50 }],
      ["run (28): 30 deg off axis, jaw 0.8", { pose: "run", yaw: 30, k: 2.1, gait: 0.3, jaw: 0.8, tongue: 1.2, dx: 15 }],
      ["hall stoop back (20)", { pose: "stoop", view: "back", k: 2.0, dx: 0 }],
      ["hall stoop profile (21)", { pose: "stoop", view: "side", k: 2.0, dx: 40, jaw: 0.15, nostril: 0.8 }],
      ["lane walk, back, head 160 (16)", { pose: "lane", view: "back", k: 1.6, headYaw: 160, dx: 0 }],
      ["climb (1): frame 0 crop", { climb0: 1 }],
      ["lunge (30): hand up, ring yanked", { pose: "stoop", yaw: 25, k: 1.8, hl: [95, 150, 30], handL: "reach", headLift: -8, jaw: 0.4, snarl: 0.5, dx: 20, chainTo: [220, 30], chainFront: 1 }],
      ["frozen at the chain (41)", { pose: "lane", view: "front", k: 1.6, dx: 0, eyeGlow: 1.3 }],
      ["crouch in snow 3/4 (33, 36)", { pose: "crouch", view: "3q", k: 2.3, dx: 10, light: "snow", chainTo: [150, 40] }],
      ["34: head tilt 12, listening", { pose: "crouch", view: "3q", k: 2.3, dx: 10, light: "snow", headTilt: 12, chainTo: [150, 40] }],
      ["35: speak (front 6.5 of the lips)", { pose: "crouch", view: "3q", k: 2.3, dx: 10, light: "snow", speak: 0.9, speakShape: "o", chainTo: [150, 40] }],
      ["35: smile 1 (corners back 4)", { pose: "crouch", view: "3q", k: 2.3, dx: 10, light: "snow", smile: 1, chainTo: [150, 40] }],
      ["37: ears forward, head up 6", { pose: "crouch", view: "3q", k: 2.3, dx: 10, light: "snow", ear: 1, headLift: 6, chainTo: [150, 40] }],
      ["crouch FRONT (33-37 alt)", { pose: "crouch", view: "front", k: 2.3, dx: 0, light: "snow", chainTo: [150, 10] }],
    ];
    await grid("creature-poses", items, 420, 620, 7, ([lab, o], x, y) => { if (o.climb0) return cell(x, y, 420, 620, `<g transform="translate(${-430 * 0.9},${-500 * 0.9}) scale(0.9)">${frame0Inner(1.0)}</g>`) + txt(x, y + 642, lab, 13, 700); const { dx, ...st } = o; return cell(x, y, 420, 620, kr({ x: 210 - (dx || 0) * st.k, y: 575, light: "moon", chainLen: 220, ...st }).svg, "url(#kbbg)", 575) + txt(x, y + 642, lab, 13, 700); });
  }
  // ---------- 3. face: profile / 3-4 / front x mouth states (head alone, 40 cm = ~280 px)
  {
    const states = [["closed", {}], ["jaw 0.5", { jaw: 0.5 }], ["jaw 1 (gape 12)", { jaw: 1 }], ["snarl 0.8", { snarl: 0.8, jaw: 0.1 }], ["speak o (35)", { speak: 1, speakShape: "o" }], ["speak m (35)", { speak: 1, speakShape: "m" }], ["smile 1 (35)", { smile: 1 }]];
    const rows = [["PROFILE", { view: "side", k: 6.4 }], ["TRUE 3/4", { view: "3q", k: 6.4 }], ["FRONT (pitch 70)", { view: "front", k: 6.4 }]];
    const items = []; rows.forEach((r) => states.forEach((s) => items.push([r, s])));
    await grid("creature-face", items, 320, 380, 7, ([[rl, ro], [sl, ss]], x, y) => cell(x, y, 320, 380, KB.head({ x: 160 + (ro.view === "front" ? 0 : -10), y: 190 + (ro.view === "front" ? 40 : 30), light: "hall", steam: 0, ...ro, ...ss }, 1.0).svg, "#4a2f7a") + txt(x, y + 402, `${rl} - ${sl}`, 13, 700));
  }
  // ---------- 4. head-turn strip (shot 27): from behind in 3/4, headYaw 0..180 in 1.2 s at 12 fps (15 + the end state), body fixed
  const ts = Array.from({ length: 15 }, (_, i) => i / 12).concat([1.2]);
  await grid("creature-headturn-strip", ts, 300, 440, 8, (t, x, y) => { const yaw = turn27(t); return cell(x, y, 300, 440, kr({ x: 175, y: 425, k: 1.62, pose: "stoop", yaw: -145, headYaw: yaw, light: "hall", chainLen: 140, steam: 0 }, 1.0).svg, "url(#kbbg)", 425) + txt(x, y + 462, `f${ts.indexOf(t)} t ${t.toFixed(2)} s  headYaw ${yaw.toFixed(0)}`, 12, 700); });
  // ---------- 5. phone cells (360 x 640): the creature at its shot scale on the sets' backgrounds
  {
    const CW = 360, CH = 640;
    const frame = (inner) => `<svg width="${CW}" height="${CH}" viewBox="0 0 1080 1920" overflow="hidden"><rect width="1080" height="1920" fill="#000"/>${inner}${K.vignette(0.3)}${K.grade()}</svg>`;
    const cells = [];
    cells.push(["1 climb", frame(frame0Inner(1.0))]);
    { K.resetIds(); KB.resetIds(); const bg = K.windowLane(K.CAM.windowLane, 1.0, { ph: 0 }).svg; cells.push(["9/14 lane walk, small", frame(bg + kr({ x: 700, y: 1060, k: 0.95, pose: "lane", view: "3q", light: "moon", gait: 0.2, chainLen: 200 }).svg)]); }
    { K.resetIds(); KB.resetIds(); const bg = K.hall(K.CAM.hall, 1.0, { state: "night", kr: 0 }).svg; cells.push(["20 hall stoop back", frame(bg + kr({ x: 540, y: 1429, k: 3.6, pose: "stoop", view: "back", light: "hall" }).svg)]); }
    { K.resetIds(); KB.resetIds(); const bg = K.hall(K.CAM.hall, 1.0, { state: "night", kr: 0 }).svg; const r = kr({ x: 0, y: 0, k: 10.8, pose: "stoop", view: "side", light: "hall", jaw: 0.2, nostril: 0.8, chainLen: 120 }); const n = r.screen.nape, e = r.screen.eyeL; cells.push(["21 profile, head 40 % wide", frame(bg + `<g transform="translate(${540 - (n[0] + e[0]) / 2 + 60},${850 - e[1]})">${r.svg}</g>`)]); }
    { K.resetIds(); KB.resetIds(); const bg = K.hall(K.CAM.hall, 1.0, { state: "night", kr: 0 }).svg; const r = kr({ x: 0, y: 0, k: 7.5, pose: "stoop", yaw: -145, headYaw: 180, light: "hall", steam: 0, chainLen: 100 }), n = r.screen.nape; cells.push(["27 headYaw 180, head 300 px", frame(bg + `<g transform="translate(${470 - n[0]},${820 - n[1]})">${r.svg}</g>`)]); }
    { K.resetIds(); KB.resetIds(); const bg = K.frontStep(K.CAM.frontStep, 1.0, { ph: 0, resi: 0 }).svg; const r = kr({ x: 0, y: 0, k: 5.2, pose: "crouch", view: "3q", light: "snow", chainTo: [150, 60], chainLen: 400 }), e = r.screen.eyeL; cells.push(["33-37 crouch 3/4 (eyes y 910)", frame(bg + `<g transform="translate(${400 - e[0] + 30},${910 - e[1]})">${r.svg}</g>`)]); }
    { K.resetIds(); KB.resetIds(); const bg = K.frontStep(K.CAM.frontStep, 1.0, { ph: 0, resi: 0 }).svg; const r = kr({ x: 0, y: 0, k: 15, pose: "crouch", view: "3q", light: "snow", smile: 1, chainLen: 100 }); const e = r.screen.eyeL; cells.push(["35 close, smile", frame(bg + `<rect width="1080" height="1920" fill="#1a1238" opacity="0.55"/><g transform="translate(${560 - e[0]},${840 - e[1]})">${r.svg}</g>`)]); }
    const w = GAP + cells.length * (CW + GAP), h = GAP + CH + GAP + 26;
    let b = `<rect width="${w}" height="${h}" fill="#15101f"/>`; cells.forEach(([lab, svg], i) => { b += `<g transform="translate(${GAP + i * (CW + GAP)},${GAP})">${svg}</g>` + txt(GAP + i * (CW + GAP), GAP + CH + 20, lab, 13, 700, "#ece4f2"); });
    await save(b, w, h, "creature-phone");
  }
  // ---------- 6. props this lib owns (FABLE 10): chain + end ring, collar worn + open (39), Kraxe, bells, mitten, hoof, hoofprints, shot 4 hoof + shadows
  {
    const W = 2000, H = 1240; let b = `<rect width="${W}" height="${H}" fill="#ece4f2"/>`;
    const box = (x, y, w, h, lab, inner, bg = "#4a2f7a") => cell(x, y, w, h, inner, bg) + txt(x, y + h + 22, lab, 14, 700);
    const k = 5;
    const chainPts = Array.from({ length: 30 }, (_, i) => [60 + i * 12.8 * k / 2.2, 180 + 55 * Math.sin(i * 0.35)]);
    b += box(12, 12, 640, 340, "chain: links 11 x 7, iron 2, pitch 7.2, end ring 16 (k 5 px/cm), #d47a2c", KB.chainSvg(chainPts.slice(0, 22), k, { endRing: 1 }));
    b += box(664, 12, 430, 340, "collar worn (band 8, star rust, clasp, throat ring 13)", KB.collarSvg({ x: 215, y: 150, k: 9 }));
    b += box(1106, 12, 430, 340, "collar OPEN (39): ends 14 apart, T-bar on 5 links", `<rect y="200" width="430" height="140" fill="#c8b8f0"/>` + KB.collarSvg({ x: 215, y: 160, k: 9, open: 1 }), "#4a3a8a");
    b += box(1548, 12, 440, 340, "bells x3 (round 8, cross slit) + mitten 16 x 11", KB.bellsSvg({ x: 130, y: 90, k: 9 }) + KB.mittenSvg({ x: 330, y: 70, k: 10 }));
    b += box(12, 400, 480, 520, "Kraxe 55 tall, rim 52 x 40, foot 38, 6 bands x 7 stakes", KB.kraxeSvg({ x: 240, y: 470, k: 6.2, yaw: 20 }));
    b += box(504, 400, 640, 250, "hoof: front / 3-4 / side (two toes 12, cleft 1.2)", KB.hoofSvg({ x: 110, y: 220, k: 7.5, view: "front" }) + KB.hoofSvg({ x: 320, y: 220, k: 7.5, view: "3q" }) + KB.hoofSvg({ x: 520, y: 220, k: 7.5, view: "side" }));
    b += box(504, 690, 640, 230, "hoofprints, stride 60 (SETS uses these), moon upper right", `<rect width="640" height="230" fill="#c8b8f0"/>` + [0, 1, 2, 3].map((i) => KB.hoofprintSvg({ x: 90 + i * 150, y: 120 + (i % 2 ? -26 : 26), k: 5.2, ang: -8 })).join(""), "#c8b8f0");
    b += box(1156, 400, 832, 520, "shot 4-5: the hoof in the 5 cm gap (216 px wide, cleft 22), 2 leg shadows 10-12 wide", `<rect width="832" height="520" fill="#2a1c40"/><rect y="300" width="832" height="90" fill="#ffcf80"/>` + KB.legShadowSvg({ x: 260, y: 380, k: 3.2, len: 140, ang: 90 - 180, op: 0.5 }) + KB.legShadowSvg({ x: 560, y: 380, k: 3.2, len: 140, ang: -90, op: 0.5 }).replace("rotate(-90)", "rotate(-96)") + KB.hoofGapSvg({ x: 416, y: 388, k: 13.5, spread: 1 }));
    b += txt(12, 970, "Owner rule (FABLE 10): chain, end ring, collar worn + open, Kraxe, rusty bells, mitten, hoof and hoofprints are drawn ONLY by legend-krampus-beast.mjs;", 15, 400);
    b += txt(12, 994, "SETS and PEOPLE import KB.chainSvg / collarSvg / kraxeSvg / bellsSvg / mittenSvg / hoofSvg / hoofprintSvg / hoofGapSvg / legShadowSvg (px placement + k px per cm).", 15, 400);
    await save(b, W, 1010, "creature-props");
  }
  // ---------- 7. frame 0 at 1080 x 1920 (sheet B composition, FABLE 9)
  await save(frame0Inner(0) + K.vignette(0.3) + K.grade(), 1080, 1920, "creature-frame0");
  await browser.close();
  report();
}

function report() {
  // stance measurements against the spec table
  const rows = [["stalk (rear 0)", { pose: "stalk" }, "hump 62, hip 38, crown 42, nose 25, horn tips 75, rim 82"], ["run (0.2)", { pose: "run" }, "hump 95, hip 70, crown 75, nose 55"], ["hall stoop (0.5)", { pose: "stoop" }, "hump 180, rim 189, crown 158, nose 142, horn tops 212, hip 103, knee 74, elbow 74, hock 38 (95 deg), claw tips 8"],
    ["lane walk (0.8)", { pose: "lane" }, "hump 214 (35 ahead of hips), crown 190, nose 171, horn tops 252, claw tips 15, hock 45 (115-130 deg)"], ["climb", { pose: "climb", view: "sideL" }, "hip 5, nose 45, crown 62, hump 82, rim 100, horn tops 115"], ["crouch", { pose: "crouch", view: "front" }, "hip 45, knee 80, hump 137, crown 118, eyes 106, nose 81, horn tips 159, rim 165"]];
  console.log("MEASURED vs SPEC (cm):");
  for (const [n, st, spec] of rows) console.log(" ", n.padEnd(16), JSON.stringify(KB.measure(st)), "\n    spec:", spec);
  // frame 0 numbers (FABLE 9 d: 620-660 px horn top to lower hoof, eye y 785, top at y 520 or lower; a: nose on the slot, x 540-960)
  frame0Report();
  // head turn (FABLE 8): projected horn length per 30 fps frame, worst neighbour change
  let worst = 0, at = 0, prev = null;
  for (let f = 0; f <= 36; f++) { const t = f / 30, r = KB.krampus({ x: 0, y: 0, k: 1, pose: "stoop", yaw: -145, headYaw: turn27(t), light: "hall" }, 1), L = r.screen.horns.map((h) => h.reduce((a, p, i) => i ? a + Math.hypot(p[0] - h[i - 1][0], p[1] - h[i - 1][1]) : 0, 0));
    if (prev) for (let i = 0; i < 2; i++) { const d = Math.abs(L[i] - prev[i]) / 85; if (d > worst) { worst = d; at = f; } } prev = L; }
  console.log(`HEAD TURN 27: worst horn length change between 30 fps frames ${(worst * 100).toFixed(1)} % of 85 (limit 8 %) at frame ${at}`);
}

// ---- frame 0 (FABLE 9): placed on the SETS slots of KS.cutaway (nose, hooves on treads 3 and 5, hands on the rail 2 and 4 treads below the newel,
// chainPath down the treads); the set's back layer, then the creature, then the set's near banister IN FRONT of hooves, cannons and hocks, then the
// creature's hands over the rail (claws toward camera, thumb behind it). Creature-local cm: origin = the landing edge (SX, SY) in set px, k 3.5.
const K0 = 3.5;
export const CLIMB_FIT = { px: -89.7, hip: -14, th: 55, crown: 49.4, nd: 6, pitch: -32 };   // the body fitted to the slots (spec 6 climb row, Fable 9)
function frame0Creature(t) {
  K.resetIds();
  const set = K.cutaway(K.CAM.cutaway, 0, { kr: 0, resi: 1 }), sl = set.slots, cam = K.CAM.cutaway, k = K0;
  const SX = 590, SY = 922, ox = 540 - cam.x, oy = 960 - cam.y, L = (p) => [-(p.x - SX) / k, -(p.y - SY) / k];
  const hv = sl.hooves.map(L), hn = sl.hands.map(L);
  const via = () => sl.chainPath.slice(1).map((q) => { const [x, h] = L({ x: q[0], y: q[1] }); return [x, h + 0.6, 6]; });
  const st = { x: SX + ox, y: SY + oy, k, pose: "climb", view: "sideL", light: "hall", key: [-0.9, 0.25], steam: 1, chainRing: 1, chainVia: via,
    stance: { ...CLIMB_FIT, fL: [hv[0][0], hv[0][1], 15], fR: [hv[1][0], hv[1][1], -15] }, hl: [hn[0][0], hn[0][1] + 4, 9], hr: [hn[1][0], hn[1][1] + 4, 4], handPose: "rail" };
  return { set, r: KB.krampus(st, t), sl, ox, oy };
}
function frame0Inner(t) {
  const { set, r } = frame0Creature(t);
  return set.layers.back + r.svg + set.layers.banister + r.hands;
}
export function frame0Report() {
  KB.resetIds(); const { r, sl, ox, oy } = frame0Creature(0), s = r.screen, ys = s.horns.flat().map((p) => p[1]), top = Math.min(...ys), low = Math.max(...s.hooves.map((p) => p[1]));
  const f = (p) => p.map(Math.round).join(",");
  console.log(`FRAME 0 (screen px): nose ${f(s.nose)} (slot ${sl.krampus.x + ox},${sl.krampus.y + oy}), eye y ${Math.round(s.eyeL[1])}, horn top y ${Math.round(top)}, lower hoof y ${Math.round(low)} -> ${Math.round(low - top)} px tall; hooves ${s.hooves.map(f).join(" ")} (slots ${sl.hooves.map((h) => f([h.x + ox, h.y + oy])).join(" ")}); wrists ${s.wrists.map(f).join(" ")}; basket rim ${f(s.basketRim)}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();

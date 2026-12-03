// Erlking legend: design sheets for the DAUGHTERS and the GIFT FLOWER (lib tools/svg2d/lib/legend-erlking-daughters.mjs), folklore look.
//   node storyboards/series/legend/erlking/ed-sheets.mjs [--only file-stem] [workDir]      (v2, 3 Dec 2026: FABLE-CHECK-1 items 11, 12, 13, 19; sol-fit: FABLE-SOL-FIT 33-37, files *-sol-fit)
// Renders every sheet in SHEETS to <workDir>/<file>.jpg (default /home/user/erlking-look/daughters/). Background #2a2466, no lettering.
// Also exports draw(t) (the poses sheet, daughters logged) so armcheck / handcheck can read the arms:
//   node tools/svg2d/armcheck.mjs storyboards/series/legend/erlking/ed-sheets.mjs --lib tools/svg2d/lib/legend-erlking-daughters.mjs   (same for handcheck.mjs)
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import * as ED from "../../../../tools/svg2d/lib/legend-erlking-daughters.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-erlking-look.mjs";
const DG = (st, t = 1) => { LK.mood(st.threat ?? 0); return ED.daughter(st, t); };
const FL = (x, y, k, st) => { LK.mood(st.threat ?? 0); return ED.flower(x, y, k, st); };
export const W = 3000, H = 1500, FPS = 30, DUR = 1;
export const TIMELINE = [{ id: "poses", at: 0, end: 1 }];
export const probe = () => ({ faces: [], captions: [] });
const BG = "#2a2466", svgOf = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${BG}"/>${body}</svg>`;
const cell = (x, y, w, h, body, bg = "") => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">${bg}${body}</svg>`;
const night = (w, h, moonX = 0.7) => { LK.mood(0.3); const M = LK.M; return `<defs><linearGradient id="ng${w}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.sky1}"/><stop offset="0.6" stop-color="${M.sky2}"/><stop offset="1" stop-color="${M.fogS}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#ng${w})"/>` + LK.lightBlobs(w * moonX, h * 0.2, [h * 0.22, h * 0.15, h * 0.1], M.moon, [0.1, 0.14, 0.2], 3, 1) + `<circle cx="${w * moonX}" cy="${h * 0.2}" r="${h * 0.055}" fill="${M.moon}"/>`; };
const fogFloor = (w, y, k = 1) => { const M = LK.M; let s = ""; for (let i = 0; i < 7; i++) { const x = (i / 6) * w * 1.1 - w * 0.05, ry = (12 + 10 * ((i * 7) % 3)) * k; s += `<path d="${LK.smoothPath([[x - 160 * k, y + 40 * k], [x - 120 * k, y - ry], [x, y - ry * 1.5], [x + 130 * k, y - ry], [x + 170 * k, y + 40 * k]], true, 0.5)}" fill="${[M.fogS, M.fog, M.fogL][i % 3]}" opacity="${[0.55, 0.45, 0.3][i % 3]}"/>`; } return s; };

// 1. turnaround: the first daughter at 5 yaws (calm), a back-left mirror, then the heads (calm front / 3/4 / profile / cold 3/4 / cold front / back)
const turnaround = () => { ED.resetIds(); let b = ""; const base = { y: 1010, k: 4.6 };
  [0, 40, 90, 135, 180].forEach((yaw, i) => { b += DG({ ...base, x: 300 + i * 520, yaw, i: 0 }).svg; });
  [[0, 0], [40, 0], [90, 0], [40, 1], [0, 1], [180, 0]].forEach(([yaw, th], j) => { b += cell(j * 440, 1060, 440, 520, DG({ x: 200 - 17 * Math.sin(ED.VARS[j % 5].lean * Math.PI / 180) * (ED.VARS[j % 5].H - 11) * 0.97, y: 250 + (ED.VARS[j % 5].H - 11) * 17, k: 17, yaw, i: j % 5, threat: th * 0.9, hairDrift: 2 }).svg.replace(/^/, "")); });
  return svgOf(2700, 1580, b); };
// 2. poses: the five side by side, then daughter 0..4 in each pose
export const POSES = [
  { pose: "stand", yaw: 40, i: 0 }, { pose: "sway", yaw: 40, i: 1 }, { pose: "cradle", yaw: 0, i: 2 }, { pose: "beckon", yaw: 40, i: 3 }, { pose: "fade", yaw: 40, i: 4, fade: 0.5 }, { pose: "stand", yaw: -40, i: 2, threat: 0.9 },
];
export function draw(t = 0) { ED.resetIds(); let b = ""; POSES.forEach((p, i) => { b += DG({ y: 1050, k: 3.4, ...p, x: 260 + i * 500 }, t).svg; }); return svgOf(W, H, b); }
const poses = () => { ED.resetIds(); let b = "";
  for (let i = 0; i < 5; i++) b += DG({ x: 280 + i * 560, y: 780, k: 3.5, yaw: 40 - i * 4, i, pose: "stand" }, 1).svg;
  const row2 = [{ pose: "sway", yaw: 40, i: 0 }, { pose: "cradle", yaw: 0, i: 1 }, { pose: "cradle", yaw: 60, i: 2 }, { pose: "beckon", yaw: 40, i: 3 }, { pose: "stand", yaw: 40, i: 4, threat: 1, tilt: 2 }];
  row2.forEach((p, j) => { b += DG({ x: 280 + j * 560, y: 1560, k: 3.5, ...p }, 1.2).svg; });
  [0.3, 0.6, 0.9].forEach((f, j) => { b += DG({ x: 280 + j * 560, y: 2340, k: 3.5, yaw: 40, i: j, pose: "stand", threat: 0.5, freeze: f }, 1).svg; });
  [0, 0.4, 0.7].forEach((th, j) => { b += cell(1680 + j * 380, 1620, 380, 760, DG({ x: -50, y: 2400, k: 12, yaw: 40, i: 3, threat: th, hairDrift: 2 }, 1).svg); });
  return svgOf(2800, 2520, b); };
// 3. flower: closed -> open, glow, frost, small, in a child's fist (placeholder)
const fist = (x, y, k, glow = 1) => { const M = LK.M, sk = M.skin, sS = M.skinS; let s = LK.lightBlobs(x, y - 3 * k, [12 * k, 7 * k], M.flowerL, [0.16 * glow, 0.22 * glow], 4, 1);
  const base = LK.smoothPath([[-4, 0], [-3.6, -4.2], [-1.5, -6.2], [2, -6.4], [4.1, -4], [4, 0.6], [1, 2.6], [-2.5, 2]], true, 0.5);
  s += `<g transform="translate(${x} ${y}) scale(${k})"><path d="${base}" fill="${sS}"/><g transform="translate(-0.3 -0.3)"><path d="${base}" fill="${sk}"/></g>`;
  [[-2.7, -5.1], [-0.6, -5.6], [1.5, -5.4], [3.1, -4.4]].forEach(([fx, fy]) => { s += `<path d="${LK.smoothPath([[fx - 1, fy + 2.4], [fx - 0.9, fy], [fx, fy - 0.9], [fx + 0.9, fy], [fx + 1, fy + 2.4]], true, 0.5)}" fill="${sk}" stroke="${INK_}" stroke-width="0.3"/>`; });
  s += `<path d="${LK.smoothPath([[-4.2, -1], [-5.6, -3.4], [-4.4, -4.6], [-3, -3.2]], true, 0.5)}" fill="${sk}" stroke="${INK_}" stroke-width="0.3"/>`;
  [[-1.65, -3.8], [0.45, -4.3], [2.3, -3.8]].forEach(([wx, wy], q) => { s += `<path d="M${wx - 0.18},${wy + 1.1}L${wx},${wy - 3.4 - q * 0.3}L${wx + 0.18},${wy + 1.1}Z" fill="#f4fbff" opacity="${0.75 * glow}"/>`; });
  return s + "</g>"; };
const INK_ = "#1a1328";
const flowerSheet = () => { ED.resetIds(); let b = ""; const k = 24;
  [0, 0.25, 0.5, 0.75, 1].forEach((o, i) => { b += FL(190 + i * 380, 380, k, { open: o, glow: 0.2 + 0.8 * o, t: 1 + i * 0.7 }).svg; });
  [0, 0.5, 1].forEach((g, i) => { b += FL(2150 + i * 340, 380, k, { open: 1, glow: g, t: 1 }).svg; });
  [0, 0.4, 0.75, 1].forEach((f, i) => { b += FL(190 + i * 380, 900, k, { open: 1, glow: 1 - 0.5 * f, frost: f, rimeOf: f > 0.3 ? 1 : 0, t: 1 + i * 0.7 }).svg; });
  [0, 0.6, 1].forEach((o, i) => { b += FL(1900 + i * 300, 900, 30, { open: o, glow: 0.6 + 0.2 * o, small: true, t: 1 }).svg; });
  b += fist(2790, 1010, 34, 1) + FL(2790, 700, 26, { open: 1, glow: 1, frost: 0.3, t: 1 }).svg; LK.mood(0.3);
  return svgOf(3000, 1180, b); };
// 4. phone: 5 cells 360 x 640 (daughters ~380 px tall at k 2.0)
const phone = () => { ED.resetIds(); let b = ""; const c = (i, body, moonX) => cell(i * 360, 0, 360, 640, body, night(360, 640, moonX));
  b += c(0, fogFloor(360, 590) + DG({ x: 180, y: 600, k: 2.3, yaw: 40, i: 0 }).svg + fogFloor(360, 620, 0.6), 0.75);
  b += c(1, fogFloor(360, 560) + [[110, 560, 1, 60, 2.0], [250, 585, 3, -50, 2.4], [185, 615, 2, 20, 2.8]].map(([x, y, i, yaw, k]) => DG({ x, y, k, yaw, i }).svg).join("") + fogFloor(360, 640, 0.7), 0.3);
  b += c(2, fogFloor(360, 590) + DG({ x: 180, y: 610, k: 2.4, yaw: 0, i: 2, pose: "cradle" }, 0.6).svg, 0.7);
  b += c(3, DG({ x: 180, y: 1150, k: 8, yaw: 30, i: 4, threat: 0.8, hairDrift: 2 }).svg, 0.8);
  b += c(4, fogFloor(360, 600) + FL(180, 330, 15, { open: 1, glow: 1, t: 1 }).svg + fist(180, 590, 26, 0.7), 0.7);
  return svgOf(1800, 640, b); };
// 5. compare: two Lechuza frames (phone size) + the daughters and the flower
const lechuza = (n) => { const p = `/tmp/claude-0/-home-user/8fdcdeb1-fdf4-5594-89b1-2a3f6a941410/scratchpad/ed-${n}.png`; return existsSync(p) ? `<image width="360" height="640" href="data:image/png;base64,${readFileSync(p).toString("base64")}"/>` : `<rect width="360" height="640" fill="#444"/>`; };
const compare = () => { ED.resetIds(); let b = cell(0, 0, 360, 640, lechuza("owl")) + cell(360, 0, 360, 640, lechuza("grandma"));
  b += cell(720, 0, 360, 640, fogFloor(360, 590) + [[110, 560, 1, 60, 2.0], [250, 585, 3, -50, 2.4], [185, 615, 2, 20, 2.8]].map(([x, y, i, yaw, k]) => DG({ x, y, k, yaw, i }).svg).join("") + fogFloor(360, 640, 0.7), night(360, 640, 0.3));
  b += cell(1080, 0, 360, 640, fogFloor(360, 590) + DG({ x: 180, y: 610, k: 2.4, yaw: 0, i: 2, pose: "cradle" }, 0.6).svg, night(360, 640, 0.7));
  b += cell(1440, 0, 360, 640, FL(180, 330, 15, { open: 1, glow: 1, t: 1 }).svg + fist(180, 590, 26, 0.7), night(360, 640, 0.7));
  return svgOf(1800, 640, b); };
// 6. freeze strip: 12 frames of fix 13 (freeze 0, 1/11 .. 1), daughter 1, threat 0.6; 7. hands + faces zoom
const freeze = () => { ED.resetIds(); let b = ""; for (let f = 0; f < 12; f++) b += cell(f * 340, 0, 340, 700, DG({ x: 190, y: 660, k: 3.2, yaw: 40, i: 1, threat: 0.6, freeze: f / 11 }, 1).svg, night(340, 700, 0.7)); return svgOf(4080, 700, b); };
const zoomWrist = (st, w = 400, h = 500, k = 22, t = 1.2) => { const r0 = DG({ x: 0, y: 0, k, ...st }, t), wr = r0.m.wristN; return cell(0, 0, w, h, DG({ x: w / 2 - wr[0], y: h / 2 - wr[1], k, ...st }, t).svg, night(w, h, 0.8)); };
const zoomHead = (st, w = 400, h = 500, k = 22) => { const r0 = DG({ x: 0, y: 0, k, ...st }, 1), hd = r0.m.head; return cell(0, 0, w, h, DG({ x: w / 2 - hd[0], y: h / 2 - hd[1] + 20, k, ...st }, 1).svg, night(w, h, 0.8)); };
const hands = () => { ED.resetIds(); let b = ""; const items = [
  zoomHead({ yaw: 0, i: 0, threat: 0 }), zoomHead({ yaw: 40, i: 2, threat: 0.5 }), zoomHead({ yaw: 40, i: 3, threat: 1 }), zoomHead({ yaw: 90, i: 4, threat: 0.8 }),
  zoomWrist({ yaw: 40, i: 3, pose: "beckon" }), zoomWrist({ yaw: 0, i: 2, pose: "cradle", threat: 0.5 }), zoomWrist({ yaw: 40, i: 1, pose: "stand", threat: 0.9 }), zoomWrist({ yaw: -40, i: 0, pose: "beckon", threat: 0.7 })];
  items.forEach((c, q) => { b += `<g transform="translate(${(q % 4) * 400} ${Math.floor(q / 4) * 500})">${c}</g>`; }); return svgOf(1600, 1000, b); };
// 8. fix-libs-5 proofs. knobturn: shot 27 at 12 fps, 24 frames over 2.14 s: i2 freeze 1, yaw -60, headYaw -60 -> +30 over 0.40-1.60 (ease), knob 0 -> 1 over 1.40-1.90 (frame f = t 0.0 .. 2.14 of the shot)
const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const knobTurn = () => { ED.resetIds(); let b = ""; for (let f = 0; f < 24; f++) { const tt = f / 12, st = { x: 0, y: 0, k: 14, yaw: -60, i: 2, threat: 0.55, freeze: 1, headYaw: -60 + 90 * ease((tt - 0.4) / 1.2), knob: ease((tt - 1.4) / 0.5) }, hd = DG(st, 50.08 + tt).m.head; b += cell((f % 8) * 300, Math.floor(f / 8) * 340, 300, 340, DG({ ...st, x: 150 - hd[0], y: 190 - hd[1] }, 50.08 + tt).svg, night(300, 340, 0.8)); } return svgOf(2400, 1020, b); };
// flowerMist: 0, 0.15 .. 1 (9 frames) of ED.flower k 28, big and small row
const flowerMist = () => { ED.resetIds(); let b = ""; for (let f = 0; f < 10; f++) { const m = f / 9; b += cell(f * 300, 0, 300, 360, FL(150, 190, 17, { open: 1, glow: 1, t: 1.2, mist: m }).svg, night(300, 360, 0.7)); b += cell(f * 300, 360, 300, 360, FL(150, 190, 17, { open: 1, glow: 1, t: 1.2, mist: m, mistDir: 1, small: 1 }).svg, night(300, 360, 0.7)); } return svgOf(3000, 720, b); };
export const SHEETS = [
  { file: "daughters-turnaround-sol-fit", w: 2700, h: 1580, svg: turnaround }, { file: "daughters-poses-sol-fit", w: 2800, h: 2520, svg: poses },
  { file: "flower-sol-fit", w: 3000, h: 1180, svg: flowerSheet }, { file: "phone-sol-fit", w: 1800, h: 640, svg: phone }, { file: "compare-sol-fit-2", w: 1800, h: 640, svg: compare },
  { file: "freeze-sol-fit", w: 4080, h: 700, svg: freeze }, { file: "hands-sol-fit-2", w: 1600, h: 1000, svg: hands },
  { file: "fixlibs5-knobturn", w: 2400, h: 1020, svg: knobTurn }, { file: "fixlibs5-flowermist", w: 3000, h: 720, svg: flowerMist },
];
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const args = process.argv.slice(2), only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;
  const pos = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--only"), WORK = pos[0] || "/home/user/erlking-look/daughters/";
  mkdirSync(WORK, { recursive: true });
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch();
  for (const S of SHEETS) { if (only && !S.file.includes(only)) continue;
    const svg = S.svg(); writeFileSync(`${WORK}${S.file}.svg`, svg);
    const pg = await br.newPage({ viewport: { width: S.w, height: S.h } }); await pg.setContent(`<body style="margin:0">${svg}</body>`);
    writeFileSync(`${WORK}${S.file}.png`, await pg.screenshot({ clip: { x: 0, y: 0, width: S.w, height: S.h } })); await pg.close();
    execFileSync("python3", ["-I", "-c", `from PIL import Image; Image.open("${WORK}${S.file}.png").convert("RGB").save("${WORK}${S.file}.jpg", quality=90)`]);
    console.log("rendered", S.file, Math.round(svg.length / 1024) + " KB svg"); }
  await br.close();
}

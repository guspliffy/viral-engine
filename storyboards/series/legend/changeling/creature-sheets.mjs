// The Changeling creature sheets (T4, 4 Dec 2026): node storyboards/series/legend/changeling/creature-sheets.mjs [model|motion|compare|all]
// -> out/legend-changeling/sheets/creature-model.png   Sol's sheet 1 layout at 1080x1920: seated in a cradle-sized wicker frame, 5 faces in a row, jig figure, 2 hands
// -> creature-motion.png   12 fps strips: jig, crawl, lunge, smoke-out, fingersOver (+ fairy shadows / shadow hands cell)
// -> creature-compare.png  model sheet beside ref/changeling-1-sheet.jpg (same size) with Sol's key points (red) and ours (yellow) + px distances;
//                          below: our frame-0 face crop beside Sol's frame-0 crop (ref/changeling-2-frame0.jpg scaled x1.1477)
// node .../creature-sheets.mjs missing -> creature-missing.png  M1 scream+flush+fists up (3 phases), M2 talk 0/.5/1 on grin + cackle, M3 droneTip (blanket stand-in), M4 fairyReach ext 0/.5/1 + curl 1, bonnetOnFloor
// The cradle drawn here is only a stage for the sheet (the cradle prop is the sets lib's). Deterministic: hash seeds only.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync, readFileSync } from "node:fs";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const LK = await import("../../../../tools/svg2d/lib/legend-changeling-look.mjs");
const CC = await import("../../../../tools/svg2d/lib/legend-changeling-creature.mjs");
const { M, INK } = LK, f = (v) => Math.round(v * 10) / 10;
const OUT = "out/legend-changeling/sheets"; mkdirSync(OUT, { recursive: true });
const which = process.argv[2] || "all";
const REF = "storyboards/series/legend/changeling/ref/";
const label = (x, y, t) => `<text x="${x}" y="${y}" font-family="monospace" font-size="15" fill="#e8dcc8" stroke="#130F2C" stroke-width="3" paint-order="stroke">${t}</text>`;
async function shot(name, w, h, body) {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<body style="margin:0;background:#17142E"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${LK.defs()}${body}</svg></body>`);
  await p.screenshot({ path: `${OUT}/${name}.png` }); await b.close(); console.log("wrote", `${OUT}/${name}.png`);
}
// wicker cradle stage (sheet only): hood oval behind, basket front with herringbone weave in front of the hem
function cradleBack() {
  const d = "M300,860 C180,700 170,330 250,240 C330,150 750,150 830,240 C910,330 900,700 780,860Z";
  let s = `<path d="${d}" fill="${M.wicker}" stroke="${INK}" stroke-width="6"/><path d="M330,840 C230,690 228,360 290,285 C360,210 720,210 790,285 C852,360 850,690 750,840Z" fill="${M.wickerS}"/>`;
  for (let i = 0; i < 22; i++) s += `<path d="M${230 + i * 30},250 l-60,600" stroke="${M.wicker}" stroke-width="5" opacity=".45"/><path d="M${230 + i * 30},250 l60,600" stroke="${M.wickerBack}" stroke-width="4" opacity=".5"/>`;
  s += `<path d="${d}" fill="none" stroke="${M.wicker}" stroke-width="22"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="4 22"/>`;
  return s;
}
function cradleFront() {
  let s = `<path d="M262,760 Q540,800 818,760 L800,880 Q540,905 280,880Z" fill="${M.wicker}" stroke="${INK}" stroke-width="6"/>`;
  for (let i = 0; i < 11; i++) { const x = 300 + i * 46; s += `<path d="M${x},800 l20,28 l-20,28 M${x + 23},800 l20,28 l-20,28" fill="none" stroke="${M.wickerS}" stroke-width="5"/>`; }
  s += `<path d="M262,762 Q540,802 818,762" fill="none" stroke="${M.wicker}" stroke-width="24"/><path d="M262,762 Q540,802 818,762" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="3 26"/>`;
  return s;
}
// Sol's key points on ref sheet 1 (measured on the 1080x1920 scaling) and ours from CC.measure
const SOL = { eyeL: [478, 186], eyeR: [592, 186], mouth: [537, 264], bow: [535, 330], tipL: [425, 585], tipR: [628, 582], bonnetTop: [540, 12], hem: [540, 768] };
const BIG = { x: 537, y: 195, k: 1, pose: "sit_up", face: "stare", light: "fire" };
function modelSvg() {
  LK.mood(LK.STATE.NF); CC.resetIds();
  let s = `<rect width="1080" height="1920" fill="${M.vig}"/><path d="M0,0 H180 C330,120 360,560 250,890 L0,890Z" fill="${M.fireGlow}"/>`;
  s += LK.patches([0, 0, 1080, 1920], [M.wallS, M.vig], 5, 4, 0.25);
  s += cradleBack() + CC.changeling(BIG) + cradleFront();
  const faces = ["sleep", "grin", "cackle", "jaw", "cower"], fx = [108, 324, 540, 756, 972];
  faces.forEach((fc, i) => { s += CC.head1({ x: fx[i], y: 1035, k: 0.58, face: fc, light: "fire", iw: 6 }); });
  s += CC.changeling({ x: 315, y: 1375, k: 0.8, light: "fire", ...CC.jig(3 / 30), iw: 5.5 });
  s += CC.handStudy({ x: 760, y: 1590, k: 1.45, ang: 205, fingers: "fan", fan: 0.8, light: "fire", iw: 4.5 });
  s += CC.handStudy({ x: 880, y: 1760, k: 1.2, ang: 75, curl: 0.75, light: "fire", iw: 4.5 });
  return s + LK.grade() + LK.vignette() + LK.grain(5);
}
async function model() { await shot("creature-model", 1080, 1920, modelSvg()); }

async function motion() {
  CC.resetIds(); const CW = 135, RH = 300, cols = 8; let s = `<rect width="1080" height="${RH * 6}" fill="#17142E"/>`;
  const cell = (r, c, inner, th = LK.STATE.MK) => { LK.mood(th); return `<svg x="${c * CW}" y="${r * RH}" width="${CW}" height="${RH}" viewBox="0 0 ${CW * 4} ${RH * 4}" overflow="hidden"><rect width="${CW * 4}" height="${RH * 4}" fill="${M.wall}"/><rect y="${RH * 3.3}" width="${CW * 4}" height="${RH * 0.7}" fill="${M.floor}"/>${inner}</svg>`; };
  for (let c = 0; c < cols; c++) { const t = c / 12;
    s += cell(0, c, CC.changeling({ x: 250, y: 420, k: 0.62, light: "moon", t, ...CC.jig(t) }));
    s += cell(1, c, CC.changeling({ x: 380, y: 620, k: 0.5, light: "iron", t, ...CC.crawl(t) }), LK.STATE.IR);
    s += cell(2, c, CC.changeling({ x: 200, y: 640, k: 0.5, light: "iron", t, ...CC.lunge(t * 1.2) }), LK.STATE.IR);
    s += cell(3, c, CC.changeling({ x: 300, y: 420, k: 0.55, light: "fire", face: "grin", t, smoke: c / (cols - 1) }), LK.STATE.NF);
    s += cell(4, c, `<rect x="0" y="560" width="540" height="40" fill="${M.sill}"/>` + CC.fairyFingers({ x: 140, y: 560, k: 2, over: CC.fingersOver(t * 1.5) }), LK.STATE.NF);
    s += cell(5, c, c < 4 ? CC.fairyShadows({ x: 120, y: 1150, h: 900, bendY: 300, t: t * 4 }) : CC.shadowHands({ x: 270, y: 800, k: 0.8, u: (c - 4) / 3, t }), LK.STATE.NF);
  }
  ["jig 12fps", "crawl 12fps", "lunge 12fps (x1.2)", "smoke-out 0..1", "fingersOver 18fps", "shadows / shadowHands"].forEach((t, r) => { s += label(6, r * RH + 18, t); });
  await shot("creature-motion", 1080, RH * 6, s);
}

async function compare() {
  const b64 = (p) => "data:image/" + (p.endsWith("png") ? "png" : "jpeg") + ";base64," + readFileSync(p).toString("base64");
  let s = `<rect width="2160" height="2720" fill="#17142E"/>`;
  s += `<image href="${b64(OUT + "/creature-model.png")}" x="0" y="0" width="1080" height="1920"/><image href="${b64(REF + "changeling-1-sheet.jpg")}" x="1080" y="0" width="1080" height="1920" preserveAspectRatio="none"/>`;
  const ours = CC.measure(BIG); let rep = [];
  for (const kk in SOL) { const a = SOL[kk], o = ours[kk], d = Math.round(Math.hypot(a[0] - o[0], a[1] - o[1]));
    rep.push(`${kk} ${d}px`);
    for (const ox of [0, 1080]) s += `<circle cx="${a[0] + ox}" cy="${a[1]}" r="6" fill="none" stroke="#ff3030" stroke-width="3"/><circle cx="${o[0] + ox}" cy="${o[1]}" r="3" fill="#ffff00"/>`; }
  s += label(10, 1910, "red = Sol key point, yellow = ours: " + rep.join(" | "));
  // frame-0 face crop: ours (x 529, y 911, k 1.42, grin, fire) vs Sol's frame 0 scaled to 1080x1920, crop [180,560,720,800]
  LK.mood(LK.STATE.NF); CC.resetIds();
  const crop = [180, 560, 720, 800];
  s += `<svg x="0" y="1920" width="1080" height="${f(800 * 1080 / 720)}" viewBox="${crop.join(" ")}" overflow="hidden" preserveAspectRatio="xMidYMin meet"><rect x="0" y="0" width="1080" height="1920" fill="${M.wickerBack}"/>${CC.changeling({ x: 529, y: 911, k: 1.42, face: "grin", grinUp: 4, light: "fire" })}</svg>`;
  s += `<svg x="1080" y="1920" width="1080" height="${f(800 * 1080 / 720)}" viewBox="${crop.join(" ")}" overflow="hidden" preserveAspectRatio="xMidYMin meet"><image href="${b64(REF + "changeling-2-frame0.jpg")}" x="0" y="0" width="1080" height="1920" preserveAspectRatio="none"/></svg>`;
  console.log("key points:", rep.join(" | "));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2160, height: 3120 } });
  await p.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="2160" height="3120" viewBox="0 0 2160 3120">${LK.defs()}${s}</svg></body>`);
  await p.screenshot({ path: `${OUT}/creature-compare.png` }); await b.close(); console.log("wrote", `${OUT}/creature-compare.png`);
}
// fix sheet (Fable items 13-16): ours (left) beside the Sol ref crop (right): frame 0 at k 1.5, jig at k .92, crawl + jaw in iron light
async function fix() {
  CC.resetIds();
  const b64 = (p) => "data:image/jpeg;base64," + readFileSync(p).toString("base64");
  const W = 540, H = 960, H2 = 700, cell = (col, row, crop, bodyFn, th, h = H) => { LK.mood(th); const body = bodyFn();
    return `<svg x="${col * W}" y="${row * H}" width="${W}" height="${h}" viewBox="${crop.join(" ")}" overflow="hidden"><rect x="-100" y="-100" width="1400" height="2200" fill="${M.wall}"/>${body}</svg>`; };
  const refc = (col, row, file, crop, h = H) => `<svg x="${col * W}" y="${row * H}" width="${W}" height="${h}" viewBox="${crop.join(" ")}" overflow="hidden"><image href="${b64(REF + file)}" x="0" y="0" width="1080" height="1920" preserveAspectRatio="none"/></svg>`;
  let s = `<rect width="${W * 4}" height="${H + H2}" fill="#17142E"/>`;
  s += cell(0, 0, [140, 600, 800, 1422], () => `<rect x="0" y="1730" width="1080" height="300" fill="${M.wicker}"/>` + CC.changeling({ x: 540, y: 919 + 9 * 1.5, k: 1.5, pose: "sit_up", face: "grin", light: "fire", t: 0.9 }), 0.1);
  s += refc(1, 0, "changeling-2-frame0.jpg", [140, 600, 800, 1422]);
  s += cell(2, 0, [400, 640, 800, 1422], () => CC.changeling({ x: 700, y: 878, k: 0.92, light: "moon", t: 0.9, ...CC.jig(0.9) }), LK.STATE.MK);
  s += refc(3, 0, "changeling-3-jig.jpg", [400, 640, 800, 1422]);
  s += cell(0, 1, [0, 900, 700, 907], () => CC.changeling({ x: 330, y: 1150, k: 0.9, pose: "crawl", face: "jaw", jaw: 1, light: "iron", ironSide: 1, t: 0.9, ...CC.crawl(0.4) }), LK.STATE.IR, H2).replace(`y="${1 * H}"`, `y="${H}"`);
  s += refc(1, 1, "changeling-4-iron.jpg", [0, 900, 700, 907], H2).replace(`y="${1 * H}"`, `y="${H}"`);
  s += cell(2, 1, [0, 900, 420, 544], () => CC.head1({ x: 225, y: 1100, k: 0.92, face: "jaw", jaw: 1, light: "iron", ironSide: 1 }), LK.STATE.IR, H2).replace(`y="${1 * H}"`, `y="${H}"`);
  s += refc(3, 1, "changeling-4-iron.jpg", [0, 900, 420, 544], H2).replace(`y="${1 * H}"`, `y="${H}"`);
  const bb = await chromium.launch(), p = await bb.newPage({ viewport: { width: W * 4, height: H + H2 } });
  await p.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W * 4}" height="${H + H2}" viewBox="0 0 ${W * 4} ${H + H2}">${LK.defs()}${s}</svg></body>`);
  await p.screenshot({ path: `${OUT}/creature-fix.png` }); await bb.close(); console.log("wrote", `${OUT}/creature-fix.png`);
}
// M-CC sheet (SHOT-SPEC MISSING M1-M4 + decision D1): see the header
async function missing() {
  CC.resetIds(); const W = 360; let s = `<rect width="1080" height="1800" fill="#17142E"/>`;
  const cell = (x, y, w, h, vb, fn, th = LK.STATE.NF) => { LK.mood(th); return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.join(" ")}" overflow="hidden"><rect x="-2000" y="-2000" width="5000" height="5000" fill="${M.wall}"/>${fn()}</svg>`; };
  // M1: scream, flush .35, fists up; phases t = 0 (fists up), .1 (down stroke at its lowest), .2 (halfway back up)
  [0, 0.1, 0.2].forEach((t, i) => { s += cell(i * W, 0, W, 470, [0, 0, 540, 705], () => CC.changeling({ x: 270, y: 330, k: 1.1, pose: "sit_up", face: "scream", flush: 0.35, fists: "up", light: "fire", t }) + label(10, 20, `M1 scream t ${t}`)); });
  // M2: talk 0 / .5 / 1 on grin (row 2) and cackle (row 3)
  ["grin", "cackle"].forEach((fc, r) => [0, 0.5, 1].forEach((tk, i) => { s += cell(i * W, 470 + r * 300, W, 300, [-200, -190, 400, 333], () => CC.head1({ x: 0, y: 0, k: 1, face: fc, talk: tk, light: "fire", iw: 5 }) + label(-190, 130, `M2 ${fc} talk ${tk}`)); }));
  // M3: limp changeling, blanket stand-in over the lower body, drone tip by its right hand (screen left) | bonnet on the floor
  s += cell(0, 1070, W, 360, [-260, 120, 400, 400], () => CC.changeling({ x: 0, y: 0, k: 1, pose: "limp", face: "sleep", light: "moon", droneTip: true, pipes: false }) + `<path d="M-300,404 Q-150,398 0,400 Q150,394 300,408 V560 H-300Z" fill="${M.linenS}" stroke="${INK}" stroke-width="5"/>` + label(-250, 140, "M3 droneTip (blanket stand-in)"), LK.STATE.MK);
  s += cell(W, 1070, W * 2, 360, [-330, -90, 1080, 360], () => `<rect x="-400" y="0" width="1500" height="400" fill="${M.floor}"/>` + CC.bonnetOnFloor(0, 120, 1) + CC.bonnetOnFloor(520, 120, 0.7, { rot: 12 }) + label(-320, -60, "D1 bonnetOnFloor k1 | k.7 rot 12"));
  // M4: fairyReach ext 0, .5, 1 + curl 1 (from the upper right, off the frame)
  [[0, 0], [0.5, 0], [1, 0], [1, 1]].forEach(([ext, curl], i) => { s += cell(i * 270, 1430, 270, 370, [0, 0, 540, 740], () => `<rect x="0" y="660" width="540" height="40" fill="${M.sill}"/>` + CC.fairyReach({ from: [800, 10], to: [210, 440], k: 1.2, ext, curl, t: 0.5 }) + label(10, 30, `M4 ext ${ext} curl ${curl}`)); });
  await shot("creature-missing", 1080, 1800, s);
}
if (which === "missing") await missing();
if (which === "fix") await fix();
if (which === "model" || which === "all") await model();
if (which === "motion" || which === "all") await motion();
if (which === "compare" || which === "all") await compare();

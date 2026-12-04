// The Tokoloshe creature sheets (T4 round 3): node storyboards/series/legend/tokoloshe/creature-sheets.mjs [turn|poses|all]
// -> out/legend-tokoloshe/sheets/creature-turn.png  (front, 3/4, side, back + the three heads and two hands of Sol's sheet)
// -> out/legend-tokoloshe/sheets/creature-poses.png (every pose by shot; each cell 360x640 = a 1080x1920 frame at 1/3, grade + vignette + grain, labelled)
// Also a board for the checks: node tools/svg2d/armcheck.mjs <this file> --lib tools/svg2d/lib/legend-tokoloshe-creature.mjs (same for handcheck):
// TIMELINE "turn" 0-1 s, "poses" 1-2 s; draw(t) returns that sheet's svg.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as LK from "../../../../tools/svg2d/lib/legend-tokoloshe-look.mjs";
import * as TC from "../../../../tools/svg2d/lib/legend-tokoloshe-creature.mjs";
const { M } = LK, f = (v) => Math.round(v * 10) / 10;
const OUT = "out/legend-tokoloshe/sheets";
export const W = 1800, H = 3200, FPS = 30, DUR = 2;
export const TIMELINE = [{ id: "turn", at: 0, end: 1 }, { id: "poses", at: 1, end: 2 }];
const label = (x, y, txt, sz = 14) => `<text x="${x}" y="${y}" font-family="monospace" font-size="${sz}" fill="#e8dcc8" stroke="#130F2C" stroke-width="3" paint-order="stroke">${txt}</text>`;
// a plain room stage (the sets lib is another task): wall, earth floor with seams, optional puddle
function stage(w, h, floorY, o = {}) {
  let s = `<rect width="${w}" height="${h}" fill="${o.dark ? M.underBed : M.wall}"/>`;
  if (!o.dark) s += LK.patches([0, 0, w, floorY], [M.wallT, M.wall], 4, 4, 0.4);
  s += `<path d="M0,${floorY} L${w},${floorY} L${w},${h} L0,${h}Z" fill="${M.earth}"/>` + LK.patches([0, floorY, w, h], [M.earthT, M.earth], 5, 3, 0.5);
  if (o.puddle) s += `<ellipse cx="${o.puddle[0]}" cy="${o.puddle[1]}" rx="${o.puddle[2]}" ry="${o.puddle[3]}" fill="${M.puddle}" opacity=".8"/><ellipse cx="${o.puddle[0] - o.puddle[2] * 0.3}" cy="${o.puddle[1] - o.puddle[3] * 0.2}" rx="${o.puddle[2] * 0.4}" ry="${o.puddle[3] * 0.3}" fill="${M.puddleT}" opacity=".7"/>`;
  if (o.moon) s += `<path d="M${o.moon[0]},${floorY} L${o.moon[1]},${floorY} L${o.moon[3]},${h} L${o.moon[2]},${h}Z" fill="${M.moon}" opacity=".35"/>`;
  return s;
}
const brick = (x, y, w, h, d = 0.4) => `<path d="M${x},${y} l${w},0 l${w * d * 0.3},${-h * d} l${-w},0Z" fill="${M.brickTop}" stroke="${M.ink}" stroke-width="3"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${M.brick}" stroke="${M.ink}" stroke-width="3"/><path d="M${x + w},${y} l${w * d * 0.3},${-h * d} l0,${h} l${-w * d * 0.3},${h * d}Z" fill="${M.brickT}" stroke="${M.ink}" stroke-width="3"/>`;
const mattress = (x0, x1, y, h, o = {}) => `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" fill="${o.blanket ? M.blanketO : M.mattress}" stroke="${M.ink}" stroke-width="4"/>` + (o.blanket ? `<path d="M${x0},${y + h} L${x1},${y + h} L${x1},${y + h + 60} L${x0},${y + h + 60}Z" fill="${M.blanketOT}" stroke="${M.ink}" stroke-width="3"/>` + Array.from({ length: Math.floor((x1 - x0) / 30) }, (_, i) => `<rect x="${x0 + 8 + i * 30}" y="${y + h + 60}" width="7" height="30" fill="${M.blanketOTassel}"/>`).join("") : "") + `<rect x="${x0}" y="${y + h}" width="${x1 - x0}" height="22" fill="${M.ironO}" stroke="${M.ink}" stroke-width="3"/>`;
function frame(x, y, w, th, build) {
  LK.mood(th);
  return `<svg x="${x}" y="${y}" width="${w}" height="${f(w * 16 / 9)}" viewBox="0 0 1080 1920" overflow="hidden">${build()}${LK.grade()}${LK.vignette()}${LK.grain(5)}</svg>`;
}
// ---------------------------------------------------------------- turn sheet: 4 views (row 1-2), three heads + two hands (row 3)
function turn() {
  TC.resetIds(); LK.mood(0.4); const cw = 900, ch = 620; let s = `<rect width="1800" height="3200" fill="${M.ink}"/>`;
  const V = [["front", 450, 560, 9.5], ["q3", 470, 560, 8.4], ["side", 300, 560, 7.2], ["back", 450, 560, 9.5]];
  V.forEach(([v, ox, oy, k], i) => {
    const x = (i % 2) * cw, y = Math.floor(i / 2) * ch;
    // fix 1: the front cell gets the hero's low hunched read (hiss rig, head low + turned, mouth shut), never a dead-front standing figure
    const body = stage(cw, ch, oy - 20, { puddle: [ox + (v === "side" ? 250 : 0), oy + 6, 330, 22] }) + TC.body(v === "front" ? "hiss" : "crouch", { view: v, x: ox, y: oy, k, facing: -1, ...(v === "front" ? { mouth: 0, flare: 0.3 } : {}) }, 1.2);
    const m = TC.last();
    s += `<svg x="${x}" y="${y}" width="${cw}" height="${ch}" viewBox="0 0 ${cw} ${ch}" overflow="hidden">${body}</svg>` + label(x + 10, y + 24, `${v}  k ${k} px/u  hump ${f((oy - m.box[1]) / k)} u  box ${f((m.box[2] - m.box[0]) / k)} u wide`);
  });
  // heads: watching / hiss / gape, and the two hand studies
  const y3 = 2 * ch, hw = 600; LK.mood(0.4);
  [["watching (shut)", 0, 0], ["hiss (17)", 0.3, 1], ["jaw too wide (25)", 1, 1]].forEach(([nm, mo, fl], i) => {
    const x = i * hw, body = stage(hw, 560, 600, {}) + TC.head({ x: 380, y: 300 }, { k: 17, mouth: mo, flare: fl, yaw: 22 }, 1.0);
    s += `<svg x="${x}" y="${y3}" width="${hw}" height="560" viewBox="0 0 ${hw} 560" overflow="hidden">${body}</svg>` + label(x + 10, y3 + 24, nm);
  });
  const y4 = y3 + 560;
  s += `<svg x="0" y="${y4}" width="900" height="700" viewBox="0 0 900 700" overflow="hidden">${stage(900, 700, 800, {})}${TC.arm0({ x: 160, y: 760 }, { k: 17, pts: [[60, -150], [210, -260]], spread: 0.6, still: true }, 2)}</svg>` + label(10, y4 + 24, "reaching (1, 2): arm0 at k 17");
  s += `<svg x="900" y="${y4}" width="900" height="700" viewBox="0 0 900 700" overflow="hidden">${stage(900, 700, 800, {})}${brick(470, 330, 300, 140)}${TC.hand({ x: 330, y: 470 }, { k: 22, rot: -30, spread: 0.3, curl: 1, th: 1, owner: "tok.brickstudy" })}</svg>` + label(910, y4 + 24, "gripping a brick (22, 24)");
  return s;
}
// ---------------------------------------------------------------- poses sheet: every shot, 5 columns of 360x640 cells
function poses() {
  TC.resetIds(); const cw = 360, chh = 640, cells = [];
  const C = (nm, th, build) => cells.push([nm, th, build]);
  const BLACK = () => `<path d="M0,1630 L140,1650 L330,1700 L520,1760 L520,1920 L0,1920Z" fill="${M.underBed}"/>`;
  // --- item 2: close parts
  C("1 frame 0: arm + hand", 0.85, () => { const st = { k: 21, spread: 0.55, curl: 0.3 }, m = TC.arm0Measure({ x: 228, y: 1698 }, st); return stage(1080, 1920, 1571, { dark: true, puddle: [400, 1760, 330, 40], moon: [700, 1080, 380, 1080] }) + TC.arm0({ x: 228, y: 1698 }, st, 1.6) + BLACK() + label(30, 1860, `arm ${m.armPx} px  reach ${m.reachPx}  hand ${m.handPx}`, 42); });
  C("2 fingers from the black (vis .35)", 0.9, () => stage(1080, 1920, 1571, { dark: true, puddle: [400, 1760, 330, 40] }) + TC.arm0({ x: 228, y: 1698 }, { k: 21, vis: 0.35, spread: 0.1, curl: 0.2, rot: -70 }, 0.3) + BLACK() + TC.eyes({ x: 775, y: 1385 }, { gap: 110, disc: 22, socket: 46, vis: 0.7 }, 0.5));
  C("2 / 7 eyes in the gap: 330 px apart", 0.9, () => stage(1080, 1920, 1571, { dark: true }) + TC.eyes({ x: 540, y: 1385 }, { gap: 330, disc: 44, socket: 88, vis: 1 }, 0.5) + label(40, 1500, "disc 44 socket 88 gap 330", 40));
  C("4 hand drops the pebble (300 px)", 0.5, () => stage(1080, 1920, 1250) + TC.hand({ x: 260, y: 640 }, { k: 25, rot: 25, spread: 0.85, curl: 0.15, th: -1, lamp: 0.6, owner: "tok.drop" }, 1) + `<ellipse cx="640" cy="1010" rx="40" ry="32" fill="${M.stoneM}" stroke="${M.ink}" stroke-width="3"/><ellipse cx="628" cy="996" rx="14" ry="7" fill="${M.stoneMCap}"/>`);
  C("4 mouth open + gulp: stone down the pouch", 0.5, () => stage(1080, 1920, 1400) + TC.head({ x: 700, y: 820 }, { k: 26, mouth: 0.75, gulp: 0.45, flare: 0.5, lamp: 0.7, rim: "lamp", light: 1 }, 1.1));
  C("27 eyes swell on the stone", 0.9, () => stage(1080, 1920, 1571, { dark: true }) + TC.eyes({ x: 540, y: 1000 }, { gap: 330, disc: 48, socket: 92, pupil: 1, look: [6, -8] }, 2.2));
  C("25 gape far too wide", 1, () => { const s = stage(1080, 1920, 1750, { dark: true }) + TC.head({ x: 680, y: 760 }, { k: 30, mouth: 1, flare: 1, lamp: 0.8, rim: "lamp", light: 1, yaw: 15 }, 1.0); const m = TC.last(); return s + label(40, 1820, `gape ${Math.round(m.gape)} px`, 44); });
  C("26 claws resting on gogo's hand", 1, () => gogoHand() + TC.hands({ x: 430, y: 560 }, { k: 22, rot: 72, spread: 0.45, th: -1, owner: "tok.on" }, 1) + clawDents(430, 560, 22, 72));
  // --- item 3: floor poses
  C("16 crouched, dripping", 0.6, () => stage(1080, 1920, 1250, { puddle: [520, 1500, 420, 36] }) + TC.body("drip", { view: "q3", x: 470, y: 1480, k: 11 }, 1.3));
  C("17 HERO hiss: width 900-980 px", 0.6, hero);
  C("18 long fingers to the stone", 0.6, () => stage(1080, 1920, 1250, { puddle: [560, 1520, 420, 36] }) + `<ellipse cx="180" cy="1540" rx="40" ry="26" fill="${M.stoneM}" stroke="${M.ink}" stroke-width="3"/>` + TC.body("reach", { view: "side", x: 560, y: 1500, k: 10.5 }, 1.0));
  C("21 staring up at the bed", 0.7, () => stage(1080, 1920, 1100, { puddle: [520, 1560, 420, 36] }) + mattress(0, 1080, 300, 120, { blanket: true }) + TC.body("stareup", { view: "q3", x: 500, y: 1540, k: 11 }, 0.8));
  C("22 gripping the brick", 0.7, () => { const k = 10.5, ox = 600, oy = 1500; return stage(1080, 1920, 1250) + brick(ox - 22 * k, oy - 9.5 * k, 20 * k, 9.5 * k) + TC.body("grip", { view: "side", x: ox, y: oy, k }, 1.0); });
  C("24 dragging: leans back, a hand slips", 0.7, () => { const k = 10.5, ox = 600, oy = 1500; return stage(1080, 1920, 1250) + brick(ox - 21 * k, oy - 9.5 * k, 20 * k, 9.5 * k) + TC.body("drag", { view: "side", x: ox, y: oy, k }, 1.0); });
  // --- item 4: action poses
  // fix 9: the bed edge is placed where the rig puts it (TC.EDGE_X through TC.project): her low corner 73 u, full bricks 84 u, mattress 14 u
  const bedAt = (o, top) => { const e = TC.project(o, [TC.EDGE_X, top, 0]); return mattress(0, e[0], e[1], 14 * o.k); };
  C("19 climbing her low corner, shriek", 0.8, () => { const o = { view: "q3", yaw: 20, pitch: 4, x: 640, y: 1640, k: 9.5 }; return stage(1080, 1920, 1300) + bedAt(o, 73) + TC.body("climb", o, 0.7); });
  C("3 / 20 jump, slap a hand short", 0.8, () => { const o = { view: "q3", yaw: 20, pitch: 4, x: 640, y: 1660, k: 9 }; return stage(1080, 1920, 1300) + bedAt(o, 84) + TC.body("jump", o, 0.9); });
  C("25 hauling onto the bed", 0.9, () => { const k = 9, ox = 560, oy = 1040; return stage(1080, 1920, 1500) + mattress(0, 1080, oy, 140, { blanket: true }) + TC.body("bedclimb", { view: "side", x: ox, y: oy, k, floor: 0, shadow: false }, 0.9); });
  C("27 frozen, eyes on the stone", 0.9, () => stage(1080, 1920, 1250, { puddle: [520, 1500, 420, 36] }) + `<ellipse cx="760" cy="420" rx="36" ry="30" fill="${M.stoneM}" stroke="${M.ink}" stroke-width="3"/>` + TC.body("frozen", { view: "q3", x: 470, y: 1480, k: 11, look: [-8, -6] }, 2.0));
  C("29 the leap out: hook silhouette", 0.5, () => `<rect width="1080" height="1920" fill="${M.wall}"/><rect x="140" y="500" width="800" height="760" fill="${M.moonDisc}"/><circle cx="740" cy="700" r="90" fill="${M.moonDiscT}"/>` + TC.body("leap", { view: "side", x: 520, y: 1220, k: 8, vis: 0.4, shadow: false, facing: 1 }, 0.5) + `<rect x="0" y="1260" width="1080" height="660" fill="${M.wall}"/>`);
  // --- item 5: invisible
  C("vis 0: only its water", 0.85, () => stage(1080, 1920, 1250, { puddle: [520, 1500, 420, 36] }) + TC.body("crouch", { view: "q3", x: 470, y: 1480, k: 11, vis: 0 }, 1.3));
  C("16 flicker: on 2 / off 3 / on 3 / off 2 / full", 0.85, () => stage(1080, 1920, 1250) + [0.1, 0, 0.4, 0, 1].map((v, i) => `<g transform="translate(0,${i * 340 - 980}) scale(1)">${TC.body("drip", { view: "q3", x: 460, y: 1480, k: 5, vis: v, wet: 0.5, shadow: false })}</g>`).join(""));
  C("4 fade: wrist -> claws (.5)", 0.6, () => stage(1080, 1920, 1250) + TC.hand({ x: 260, y: 640 }, { k: 25, rot: 25, spread: 0.85, curl: 0.15, th: -1, reveal: 0.5, owner: "tok.fade" }, 1));
  C("8 / 10 / 14 wet prints", 0.4, () => stage(1080, 1920, 600) + TC.prints({ pts: [[200, 1650, -60], [420, 1420, -60], [560, 1180, -55], [740, 960, -60]], k: 14, squash: 0.55, born: [0, 0, 0, 0.98] }, 1.0));
  C("11-14 blanket dent", 0.4, () => `<rect width="1080" height="1920" fill="${M.blanketO}"/>` + LK.patches([0, 0, 1080, 1920], [M.blanketOT, M.blanketO], 9, 4, 0.5) + TC.dent({ x: 540, y: 1000, k: 12, t0: 0 }, 3));
  let s = `<rect width="1800" height="3200" fill="${M.ink}"/>`;
  cells.forEach(([nm, th, build], i) => { const x = (i % 5) * cw, y = Math.floor(i / 5) * chh; s += frame(x, y, cw, th, build) + label(x + 8, y + 20, nm); });
  return s;
}
// fix 1 (Fable 1): the hero is sized by WIDTH (940 px, 900-980), 28 deg off front (yaw 62), a low sprawl as look-3; never the dead-front standing view
export const HERO = { view: "front", yaw: 62, pitch: 9, persp: 70, k: 1, x: 0, y: 0, rim: "lamp", light: -1, lamp: 0.4 };
function hero() {
  const o = HERO, m1 = TC.measure("hiss", o, 1.0), k = 940 / (m1.box[2] - m1.box[0]), m = TC.measure("hiss", { ...o, k }, 1.0);
  const x = 540 - (m.box[0] + m.box[2]) / 2, y = 1560 - m.low;
  const s = stage(1080, 1920, 1080, { puddle: [560, 1580, 520, 80] }) + TC.body("hiss", { ...o, k, x, y }, 1.0);
  const L = TC.last(), bw = L.box[2] - L.box[0], bh = L.box[3] - L.box[1];
  return s + `<line x1="${f(L.box[0])}" x2="${f(L.box[2])}" y1="1640" y2="1640" stroke="#e8dcc8" stroke-width="4"/>` + label(40, 1720, `k ${f(k)}  width ${Math.round(bw)} px  box ${f(bw / bh)}:1`, 34) + label(40, 1770, `mouth ${Math.round(L.mouthH)} px  head ${Math.round(L.headW)} px`, 34);
}
function gogoHand() {
  // her hand from above (DESIGN-PEOPLE colours via LK.M): wrist to the right, three finger lobes to the left
  let s = `<rect width="1080" height="1920" fill="${M.blanketO}"/>` + LK.patches([0, 0, 1080, 1920], [M.blanketOT], 3, 3, 0.5);
  s += `<path d="${LK.smoothPath([[1080, 520], [760, 540], [600, 560], [560, 700], [600, 860], [760, 880], [1080, 900]], true, 0.4)}" fill="${M.gogoHand}" stroke="${M.ink}" stroke-width="4"/>`;
  [[560, 610], [520, 710], [550, 810]].forEach(([x, y], i) => { s += `<path d="${LK.taper([[x + 120, y], [x - 60, y + 4], [x - 210, y + 12]], 92, 64, 4, i)}" fill="${M.gogoHand}" stroke="${M.ink}" stroke-width="4"/><path d="M${x - 150},${y - 20} q18,20 0,40" stroke="${M.gogoSkinT}" stroke-width="5" fill="none"/>`; });
  return s;
}
const clawDents = (x, y, k, rot) => { const h = TC.handTip({ x, y }, { k, rot, spread: 0.45, curl: 1, view: "top", th: -1 }); return `<ellipse cx="${f(h[0])}" cy="${f(h[1] + 10)}" rx="22" ry="7" fill="${M.gogoSkinT}" opacity=".7"/>`; };

export function draw(t) { return t < 1 ? turn() : poses(); }
async function shot(name, w, h, body) {
  const require = createRequire(resolve("tools/svg2d/render.mjs")), { chromium } = require("playwright");
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<body style="margin:0;background:#17142E"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${LK.defs()}${body}</svg></body>`);
  await p.screenshot({ path: `${OUT}/${name}.png` }); await b.close(); console.log("wrote", `${OUT}/${name}.png`);
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync(OUT, { recursive: true }); const which = process.argv[2] || "all";
  if (which === "turn" || which === "all") await shot("creature-turn", 1800, 1240 + 560 + 700, turn());
  if (which === "poses" || which === "all") await shot("creature-poses", 1800, 3200, poses());
}

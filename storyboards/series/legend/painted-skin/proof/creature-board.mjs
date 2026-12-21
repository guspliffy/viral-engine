// Painted Skin F1 proof board: the demon (legend-pskin-creature.mjs) and the empty skins (stock/skin.mjs). One TIMELINE shot per move.
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/painted-skin/proof/creature-board.mjs   (also armcheck / legcheck / facecheck --every 0.1)
//   PS_SHEETS=1 node storyboards/series/legend/painted-skin/proof/creature-board.mjs [outDir]       -> creature-*.jpg sheets
// The skins use the stock builder's presets girl-loops and servant-brown when presets.mjs has them (it does since 11 Dec); else stand-ins
// (stock woman heart / lips in the DESIGN 2 colours, preset granny-kappogi). PS_GIRL / PS_CRONE = other preset names.
import { logSurface } from "../../../../../tools/svg2d/lib/contacts.mjs";
import { makeStock, drawStock, resetIds } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { preset, PRESETS } from "../../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { skinCloth, skinLast } from "../../../../../tools/svg2d/lib/folklore/stock/skin.mjs";
import * as PS from "../../../../../tools/svg2d/lib/legend-pskin-creature.mjs";
import * as PP from "../../../../../tools/svg2d/lib/legend-pskin-props.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1580;
const WALL = "#3b3358", FLOORC = "#5a4636", GREY = "#cfc6b4", F30 = 1 / 30;
const her = PS.demon();
const pick = (env, fallback) => (process.env[env] && PRESETS.includes(process.env[env]) ? preset(process.env[env], { owner: env }) : PRESETS.includes(fallback[0]) ? preset(fallback[0], { owner: env }) : fallback[1]());
export const girl = pick("PS_GIRL", ["girl-loops", () => makeStock("woman", { owner: "girl", head: "heart", face: "lips", garment: "blouse", colours: { skin: "#f2d6bf", skinS: "#dcb49c", hair: "#15111c", blouse: "#f0bfae", blouseS: "#d9a394", main: "#b9a6d2", mainS: "#8f7cad", sash: "#9cc3a2", mouth: "#b8334a", skirtBand: "#f4ead8" } })]);
export const crone = pick("PS_CRONE", ["servant-brown", () => preset("granny-kappogi", { owner: "crone" })]);
const woman = makeStock("woman", { owner: "woman" });
const anyDraw = (p, pose, at) => (p.layers?.length ? drawLayered(p, pose, at) : drawStock(p, pose, at));
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
const floorShadow = (x, k, w = 0.9, y = FLOOR) => `<ellipse cx="${x.toFixed(1)}" cy="${y}" rx="${(w * k).toFixed(1)}" ry="${(0.1 * k).toFixed(1)}" fill="#000" opacity="0.25"/>`;
const gA = actor(girl, { dir: 1 }), cA = actor(crone, { dir: 1 }), wA = actor(woman, { dir: 1 });

const SHOTS = [];
// 1 lineup: the stock woman (6.4) beside the demon upright (7.0), then her rest views
SHOTS.push({ id: "lineup", dur: 1.0, f: (u) => {
  const k = 104; let s = "";
  s += floorShadow(150, k, 0.6, 900) + drawStock(woman, wA.rest(u).pose, { x: 150, y: 900, k, yaw: 0, on: "floor1" }) + label("woman 6.4", 150, 950);
  const a = PS.stand(her, u, { yaw: 0, hunch: 0 }); s += floorShadow(450, k, 0.6, 900) + PS.draw(her, a.pose, { x: 450, y: 900, k, yaw: 0, on: "floor1" }, a.st) + label("demon 7.0 (hunch 0)", 450, 950);
  const b = PS.stand(her, u, { yaw: 35 }); s += floorShadow(830, k, 0.6, 900) + PS.draw(her, b.pose, { x: 830, y: 900, k, yaw: 35, on: "floor1" }, b.st, { silent: true }) + label("rest 3/4", 830, 950);
  [[90, "profile R"], [-90, "profile L"], [180, "back"]].forEach(([yaw, nm], i) => { const q = PS.stand(her, u, { yaw }), x = 190 + i * 350; s += floorShadow(x, k, 0.6, 1800) + PS.draw(her, q.pose, { x, y: 1800, k, yaw, on: "floor2" }, q.st, { silent: true }) + label(nm, x, 1850); });
  return `<line x1="40" y1="${900 - 7 * k}" x2="640" y2="${900 - 7 * k}" stroke="${GREY}" stroke-dasharray="6 6"/><line x1="40" y1="${900 - 6.4 * k}" x2="640" y2="${900 - 6.4 * k}" stroke="${GREY}" stroke-dasharray="2 8"/>` + s; } });
// 2 face states at phone size: head 330 px wide (k 472)
for (const [face, yaw] of [["calm", 0], ["grin", 0], ["grind", 35], ["grunt", -35]]) SHOTS.push({ id: "face." + face, dur: 0.8, f: (u) => {
  const q = PS.stand(her, u, { yaw, face }), k = 472, at = PS.atForHead(her, q.pose, { k, yaw }, [540, 820], { ...q.st, face: "calm" });
  return PS.draw(her, q.pose, at, q.st) + label(face + (yaw ? " 3/4" : ""), 540, 1500, 40); } });
SHOTS.push({ id: "face.profile", dur: 0.6, f: (u) => { const q = PS.stand(her, u, { yaw: 90, face: "grind" }), k = 472, at = PS.atForHead(her, q.pose, { k, yaw: 90 }, [540, 820], { ...q.st, face: "calm" }); return PS.draw(her, q.pose, at, q.st) + label("grind, profile", 540, 1500, 40); } });
// 3 skinWipe, shot 3 timing (72 f), head 620 px wide (k 890)
SHOTS.push({ id: "skinWipe", dur: 2.4, f: (u) => { const k = 890, at = { x: 540, y: 860 + 5.9 * k, k, yaw: 0 }; return PS.skinWipe(her, girl, u, at); } });
// 4 the held skin, 2 shakes at 3 Hz; it hangs 0.9 hh to screen-left of her (PS.skinHold), her hands on the two grips 5.6 hh high, her grin clear of it
SHOTS.push({ id: "shake", dur: 1.5, f: (u) => {
  const k = 118, hAt = { x: 600, y: FLOOR, k, yaw: 0, on: "floor" }, H = PS.skinHold(hAt), shake = Math.max(0, Math.min(1, (u - 0.3) / 0.1)) * Math.max(0, Math.min(1, (0.97 - u) / 0.1));
  const cloth = skinCloth(girl, "held", u, { ...H, shake }), g = skinLast(), q = PS.stand(her, u, { yaw: 0, face: "grin", hunch: 0.3 });
  q.pose.hands = { L: { px: [g.L[0] - 0.05 * k, g.L[1] + 0.34 * k], pose: "grip", holds: "skin", front: true }, R: { px: [g.R[0] + 0.05 * k, g.R[1] + 0.34 * k], pose: "grip", holds: "skin", front: true } };
  q.pose.side = 0; q.pose.roll = 0; q.pose.root = [0, q.pose.root[1], q.pose.root[2]];
  const st = { ...q.st, lag: [0, 0] };
  // the skin hangs beside her and in front of her right arm; her two hands are drawn again over its shoulders
  const body = PS.draw(her, q.pose, hAt, st), hands = PS.last.hands;
  let over = ""; for (const S of ["L", "R"]) { const h = hands[S]; over += `<clipPath id="hc${S}"><circle cx="${h.grip[0].toFixed(1)}" cy="${h.grip[1].toFixed(1)}" r="${(0.5 * k).toFixed(1)}"/></clipPath>`; }
  const again = PS.draw(her, q.pose, { ...hAt, on: undefined }, st, { silent: true, only: "arms" });
  return floorShadow(600, k, 1.0) + body + cloth + `<g clip-path="url(#hcL)">${again}</g><g clip-path="url(#hcR)">${again.replace(/id="/g, 'id="z').replace(/url\(#/g, "url(#z").replace(/href="#/g, 'href="#z')}</g>` + over; } });
// 5 the slide-off (shot 28): 10 f wipe + 6 f pile, then she stands free
SHOTS.push({ id: "slideOff", dur: 1.0, f: (u) => { const k = 150, at = { x: 600, y: FLOOR, k, yaw: 35, on: "floor" }; return floorShadow(600, k) + PS.slideOff(her, crone, u - 4 * F30, at, { pose: cA.rest(0).pose, girl, brush: (b) => PP.brush({ x: b.x, y: b.y, k: b.k / 23, rot: b.rot }) }); } });
// 6 allFours: drop 18 f, crawl 2 x 10 f, lunge 12 f
SHOTS.push({ id: "allFours", dur: 1.9, f: (u) => { const k = 118, s = PS.allFours(her, u, { dir: 1 }); return PS.draw(her, s.pose, { x: 130, y: FLOOR, k, yaw: s.yaw, on: "floor" }, s.st) + label(s.phase, 540, 1700, 34); } });
SHOTS.push({ id: "allFours.34", dur: 1.4, f: (u) => { const k = 130, s = PS.allFours(her, u, { dir: -1, yaw: -55, lungeAt: Infinity }); return PS.draw(her, s.pose, { x: 800, y: FLOOR, k, yaw: s.yaw, on: "floor" }, s.st) + label(s.phase + " 3/4", 540, 1700, 34); } });
// 7 smokeBurst + the stream into a point (the gourd's mouth)
SHOTS.push({ id: "smoke", dur: 1.6, f: (u) => { const k = 130, s = PS.allFours(her, 1.2, { dir: 1, lungeAt: Infinity }), to = [900, 900];
  return (u < 0.1 ? PS.draw(her, s.pose, { x: 300, y: FLOOR, k, yaw: 90, on: "floor" }, { ...s.st, lag: [0, 0] }) : PS.smokeBurst(her, s.pose, u - 0.1, { x: 300, y: FLOOR, k, yaw: 90 }, { st: s.st, dir: 1, to, streamAt: 0.5 })) + `<circle cx="${to[0]}" cy="${to[1]}" r="10" fill="none" stroke="${GREY}"/>`; } });
// 8 shadows on paper: the girl walks (slim, hair), the demon walks at hunch 0.6 and rises to 7.0
SHOTS.push({ id: "shadows", dur: 1.6, f: (u) => {
  const k = 105, paper = `<rect x="60" y="300" width="960" height="1330" fill="#e9c98a"/><path d="M60,740 H1020 M60,1190 H1020 M380,300 V1630 M700,300 V1630" stroke="#5a3a2a" stroke-width="10" fill="none"/>`;
  const g = play(u, gA.walk()), gs = PS.girlShadow(girl, g.pose, { x: 250 + g.x * k, y: FLOOR, k, yaw: g.yaw, on: "floor" });
  const dA = actor(her, { dir: -1 }), d = play(u, dA.walk()), hunch = 0.6 * (1 - Math.min(1, Math.max(0, (u - 0.9) / (10 * F30))) ** 2 * (3 - 2 * Math.min(1, Math.max(0, (u - 0.9) / (10 * F30)))));
  const ds = PS.shadow(her, d.pose, { x: 860 + d.x * k * 1.15, y: FLOOR, k: k * 1.15, yaw: d.yaw, on: "floor" }, { hunch, face: "grind", t: u });
  return paper + `<clipPath id="pp"><rect x="60" y="300" width="960" height="1330"/></clipPath><g clip-path="url(#pp)">${gs}${ds}</g>`; } });
// 9 the skin as cloth: flat on the table with the lips painted, the pile, the roll
SHOTS.push({ id: "skin.flat", dur: 1.8, f: (u) => { const k = 150, e = { x: 380, y: 1000, k };
  const table = `<path d="M120,${1000 - 0.62 * k} H1000 V${1000 + 0.12 * k} H120 Z" fill="#6b3d2e" stroke="#1a1040" stroke-width="5"/><rect x="170" y="${1000 + 0.12 * k}" width="50" height="500" fill="#4d2b22"/><rect x="900" y="${1000 + 0.12 * k}" width="50" height="500" fill="#4d2b22"/>`;
  const s = skinCloth(girl, "flat", u, { at: e, dir: 1 }), L = skinLast();
  return table + s + `<circle cx="${L.tip[0].toFixed(1)}" cy="${L.tip[1].toFixed(1)}" r="9" fill="#b8334a" stroke="#1a1040" stroke-width="2"/><path d="M${L.tip[0].toFixed(1)},${L.tip[1].toFixed(1)} l60,-150" stroke="#3f8f6a" stroke-width="12" stroke-linecap="round"/>`; } });
SHOTS.push({ id: "skin.pile-roll", dur: 1.4, f: (u) => { const k = 170;
  return skinCloth(crone, "pile", u / 0.4, { at: { x: 300, y: 700, k }, dir: 1, lining: girl }) + label("pile (crone)", 300, 780) + skinCloth(girl, "pile", 1, { at: { x: 780, y: 700, k }, dir: -1 }) + label("pile (girl)", 780, 780)
    + skinCloth(crone, "roll", Math.min(1, u / 1.0), { at: { x: 540, y: 1200, k }, lining: girl }) + label("roll, girl side out", 540, 1330)
    + skinCloth(crone, "roll", 1, { at: { x: 540, y: 1600, k: 120 }, lining: girl, rot: -78 }); } });

export const TIMELINE = []; let t0 = 0;
for (const s of SHOTS) { s.at = t0; s.end = t0 + s.dur; TIMELINE.push({ id: s.id, at: +t0.toFixed(3), end: +s.end.toFixed(3) }); t0 += s.dur; }
export const DUR = +t0.toFixed(3);
export const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);
export function draw(t) {
  resetIds();
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] }); logSurface({ id: "floor1", a: [0, 900], b: [W, 900] }); logSurface({ id: "floor2", a: [0, 1800], b: [W, 1800] });
  const sh = shotAt(t), u = Math.min(sh.dur - 1e-6, t - sh.at), two = sh.id === "lineup";
  const bg = `<rect width="${W}" height="${H}" fill="${WALL}"/>` + (two ? `<rect y="900" width="${W}" height="60" fill="${FLOORC}"/><rect y="1800" width="${W}" height="120" fill="${FLOORC}"/>` : sh.id.startsWith("face") || sh.id === "skinWipe" || sh.id.startsWith("skin.") ? "" : `<rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${FLOORC}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bg}${sh.f(u)}${label(sh.id, 540, 70, 34)}</svg>`;
}

// the sheets: [name, shot id, times (s in the shot), crop [x, y, w, h], columns]
if (process.env.PS_SHEETS) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/painted-skin/sheets", only = process.env.PS_SHEETS === "1" ? null : process.env.PS_SHEETS.split(",");
  const fr = (a, b, nn) => Array.from({ length: nn }, (_, i) => (a + ((b - a) * i) / (nn - 1)) * F30);
  const SHEETS = [
    ["lineup", [["lineup", [0.5]]], [0, 100, 1080, 1790], 1],
    ["faces", [["face.calm", [0.3]], ["face.grin", [0.3]], ["face.grind", [0.3]], ["face.grunt", [0.1]]], [240, 510, 600, 600], 2],
    ["faces2", [["face.grind", [0.3 + 2 / 30]], ["face.grunt", [0.2]], ["face.profile", [0.3]], ["face.profile", [0.3 + 2 / 30]]], [240, 510, 600, 600], 2],
    ["skinWipe", [["skinWipe", [0, 10, 18, 24, 27, 30, 36, 40, 44, 49, 55, 71].map((f) => f * F30)]], [60, 330, 960, 1100], 6],
    ["shake", [["shake", fr(6, 32, 10)]], [140, 560, 800, 1100], 5],
    ["slideOff", [["slideOff", [0, 4, 7, 10, 13, 16, 18, 20, 22, 24, 26, 29].map((f) => f * F30)]], [150, 360, 900, 1300], 6],
    ["allFours", [["allFours", [0, 5, 10, 14, 18, 23, 28, 33, 38, 42, 46, 50].map((f) => f * F30)]], [0, 700, 1080, 960], 4],
    ["allFours34", [["allFours.34", fr(0, 40, 8)]], [0, 760, 1080, 900], 4],
    ["smoke", [["smoke", fr(2, 46, 12)]], [0, 700, 1080, 960], 4],
    ["shadow", [["shadows", fr(0, 46, 10)]], [60, 300, 960, 1330], 5],
    ["skin-flat", [["skin.flat", [0, 9, 18, 27, 36, 45, 53].map((f) => f * F30)], ["skin.pile-roll", [2, 8, 15, 22, 30, 40].map((f) => f * F30)]], [60, 520, 960, 1220], 5],
  ];
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright-core");
  const exe = process.env.PS_CHROME ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
  const b = await chromium.launch({ executablePath: exe }), dir = mkdtempSync(`${tmpdir()}/pskin-`), pg = await b.newPage({ viewport: { width: W, height: H } });
  mkdirSync(out, { recursive: true });
  for (const [name, picks, crop, cols] of SHEETS) {
    if (only && !only.includes(name)) continue;
    const frames = picks.flatMap(([id, ts]) => { const s = SHOTS.find((q) => q.id === id); return ts.map((u) => s.at + Math.min(u, s.dur - 0.01)); });
    const rows = Math.ceil(frames.length / cols), sc = Math.min(1200 / (cols * crop[2]), 1200 / (rows * crop[3])), CW = Math.floor(crop[2] * sc), CH = Math.floor(crop[3] * sc);
    let cells = "";
    for (let i = 0; i < frames.length; i++) {
      writeFileSync(`${dir}/f.html`, `<body style="margin:0">${draw(frames[i])}</body>`);
      await pg.goto(`file://${dir}/f.html`, { waitUntil: "load" });
      const img = (await pg.screenshot({ type: "jpeg", quality: 90, clip: { x: crop[0], y: crop[1], width: crop[2], height: crop[3] } })).toString("base64");
      cells += `<img src="data:image/jpeg;base64,${img}" style="position:absolute;left:${(i % cols) * CW}px;top:${Math.floor(i / cols) * CH}px;width:${CW}px;height:${CH}px">`;
    }
    const pg2 = await b.newPage({ viewport: { width: cols * CW, height: rows * CH } });
    writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:#222">${cells}</body>`);
    await pg2.goto(`file://${dir}/s.html`, { waitUntil: "load" });
    await pg2.screenshot({ path: `${out}/creature-${name}.jpg`, type: "jpeg", quality: 86 }); await pg2.close(); console.log(`${out}/creature-${name}.jpg`, cols * CW, rows * CH);
  }
  await b.close();
}

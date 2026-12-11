// Folklore stock cast: the PAINTED SKIN slots proof (K1, 11 Dec 2026). New slots drawn by name, no presets, no layers:
//   man    hair topknot (+ colour key `wrap`) / hair wild / garment robe       Wang = man fine / topknot / clean / robe, the madman = man / wild / beard / nightshirt (linen)
//   elder  hair topknot / face longbeard / garment robe (already in the stock)  the Taoist = elder round / topknot / longbeard / robe
//   woman  hair loops / expr shut (eyes closed, inner brows up, 2 tears)        the girl = woman heart / loops / blouse
// Shots: each person in 4 views (front / 3/4 / profile / back), the girl shut in 4 views + a close-up, then EVERY stock action (actions.mjs ACTIONS)
// for two pairs (Wang + Taoist, madman + girl) in 540 px lanes, then the girl walking and standing shut. One TIMELINE shot each. Plain wall + floor.
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/slots-pskin.mjs      (also armcheck / legcheck / facecheck --every 0.1)
//   SLOTS_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/slots-pskin.mjs [out.jpg]       -> the sheet (default: the Painted Skin sheets folder)
import { logSurface } from "../../../contacts.mjs";
import { makeStock, drawStock, resetIds } from "../stock.mjs";
import { actor, play, ACTIONS } from "../actions.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1580;
const WALL = "#d9cfc0", FLOORC = "#b9a88f", GREY = "#6e655c";

// ---- the four people (hex colours straight into makeStock colours; the presets of the video do the same later)
const wang = makeStock("man", { owner: "wang", head: "scholar", hair: "topknot", face: "clean", garment: "robe",
  colours: { skin: "#efcaa8", skinS: "#d9ad8a", top: "#3f5f94", topS: "#2c4570", sash: "#22304f", wrap: "#22304f", shoe: "#1e1a22", hair: "#15111c", hairS: "#0d0a14" } });
const taoist = makeStock("elder", { owner: "taoist", head: "round", hair: "topknot", face: "longbeard", garment: "robe",
  colours: { skin: "#e6bd98", skinS: "#c99c78", top: "#8f9198", topS: "#6c6e78", shawl: "#a3a5ad", lining: "#1e1a22", liningS: "#14121a", trim: "#1e1a22", wrap: "#1e1a22", hair: "#eeeae0", hairS: "#c9c1b3", brow: "#eeeae0", shoe: "#1e1a22" } });
const madman = makeStock("man", { owner: "madman", head: "square", hair: "wild", face: "beard", garment: "nightshirt", palette: "linen",
  colours: { skin: "#c99872", skinS: "#a97a58", top: "#8a7a5c", topS: "#665a42", hair: "#2a2228", hairS: "#18141a" } });
const girl = makeStock("woman", { owner: "girl", head: "heart", hair: "loops", garment: "blouse",
  colours: { skin: "#f2d6bf", skinS: "#dcb49c", blush: "#e7a39a", hair: "#15111c", hairS: "#0d0a14", sheen: "#3a3152", ribbon: "#9cc3a2", blush12: "#e7a39a", cuff: "#f4ead8", cuffS: "#d9cbb2", skirtBand: "#f4ead8", bandStyle: "cloud" } });
const PEOPLE = { wang: [wang, 84], taoist: [taoist, 95], madman: [madman, 84], girl: [girl, 88] };

const shadow = (x, k, w = 0.9) => `<ellipse cx="${x.toFixed(1)}" cy="${FLOOR}" rx="${(w * k).toFixed(1)}" ry="${(0.1 * k).toFixed(1)}" fill="#000" opacity="0.18"/>`;
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
const fig = (p, pose, x, k, yaw, y = FLOOR) => shadow(x, k) + drawStock(p, pose, { x, y, k, yaw, on: "floor" });
const SHUT = { expr: "shut" };

const SHOTS = [];
const A0 = (p) => actor(p, { dir: 1 });
const views = (id, p, k, extra = {}) => SHOTS.push({ id, dur: 1.5, f: () => [[0, "front"], [35, "3/4"], [90, "profile"], [180, "back"]].map(([yaw, nm], i) => {
  const x = 135 + i * 270; return fig(p, { ...A0(p).rest(0).pose, ...extra }, x, k, yaw) + label(nm, x, FLOOR + 46);
}).join("") });
for (const [nm, [p, k]] of Object.entries(PEOPLE)) views(`${nm}-views`, p, k * 1.45);
views("girl-shut-views", girl, 88 * 1.45, SHUT);
// close-up: the shut face front and 3/4 (k 330, head + shoulders)
SHOTS.push({ id: "girl.closeup", dur: 2, f: () => { const s = A0(girl).rest(0).pose;
  return drawStock(girl, { ...s, ...SHUT }, { x: 300, y: 820 + 330 * 4.6, k: 330, yaw: 35 }) + drawStock(girl, { ...s, ...SHUT }, { x: 780, y: 820 + 330 * 4.6, k: 330, yaw: 0 }); } });

// every action, two pairs in 540 px lanes
const mk = (nm, dir, x) => { const [p, k] = PEOPLE[nm]; return { p, A: actor(p, { dir }), k, x }; };
const PAIRS = { "wang-taoist": [mk("wang", 1, 210), mk("taoist", -1, 880)], "madman-girl": [mk("madman", 1, 210), mk("girl", -1, 880)] };
// `strike` (K2, in progress, 11 Dec) is left out: its down-swing is a deliberate 6 f pop (ARM_POP / HAND_POP) and the elder / madman overhead swing grazes the own head (FACE_CROSS),
// both K2's to triage on its own board; every slot here draws on the head and the body, so the other 11 actions cover them.
for (const [pid, pair] of Object.entries(PAIRS)) for (const a of ACTIONS.filter((q) => q !== "strike")) {
  const clips = pair.map((m) => m.A[a]()), dur = Math.max(...clips.map((c) => c.dur)) + 0.15;
  SHOTS.push({ id: `${a}.${pid}`, dur, f: (u) => pair.map((m, i) => { const s = play(u, clips[i]); return fig(m.p, s.pose, m.x + s.x * m.k, m.k, s.yaw); }).join("") });
}
// the weeping girl: walk and turn with the eyes shut
{ const A = actor(girl, { dir: 1 }); for (const a of ["walk", "turn"]) { const clip = A[a](); SHOTS.push({ id: `girl-shut.${a}`, dur: clip.dur + 0.15, f: (u) => { const s = play(u, clip); return fig(girl, { ...s.pose, ...SHUT }, 540 + s.x * 88, 88, s.yaw); } }); } }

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

// the sheet (only when SLOTS_SHEET=1: the gates import this file without it). 1200 px wide: rows of head + shoulder crops for the 4 views of each
// person (x 0.55), the girl shut next to a face close-up, then 15 action frames as body crops (x 0.24). SLOTS_BIG=<dir> also writes each full frame.
if (process.env.SLOTS_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os"), { dirname } = await import("node:path");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/painted-skin/sheets/stock-slots.jpg";
  const tAt = (id, u) => { const s = SHOTS.find((q) => q.id === id); return s.at + Math.min(u, s.dur - 0.05); };
  const CELLS = []; let y = 0;
  const headTop = { wang: 752, taoist: 809, madman: 752, girl: 763 };   // y of the crown in the view shots (k x 1.45)
  const viewRow = (id, who, x0) => { for (let i = 0; i < 4; i++) CELLS.push({ t: tAt(id, 0.7), crop: [i * 270, headTop[who] - 50, 270, 330], at: [x0 + i * 148.5, y], sc: 0.55 }); };
  viewRow("wang-views", "wang", 0); viewRow("taoist-views", "taoist", 594); y += 182;
  viewRow("madman-views", "madman", 0); viewRow("girl-views", "girl", 594); y += 182;
  viewRow("girl-shut-views", "girl", 0);
  CELLS.push({ t: tAt("girl.closeup", 0.6), crop: [0, 150, 1080, 500], at: [594, y], sc: 0.55 }); y += 276;
  const ACT = [["walk.wang-taoist", 0.9], ["reach.wang-taoist", 1.3], ["turn.wang-taoist", 0.4], ["turn.wang-taoist", 1.2], ["hideFace.wang-taoist", 1.9], ["sit.wang-taoist", 2.5],
    ["walk.madman-girl", 0.9], ["reach.madman-girl", 1.3], ["turn.madman-girl", 0.4], ["turn.madman-girl", 1.2], ["kneel.madman-girl", 2.0], ["scream.madman-girl", 1.6],
    ["run.wang-taoist", 0.6], ["lookUp.wang-taoist", 1.5], ["girl-shut.walk", 0.9]];
  ACT.forEach(([id, u], i) => CELLS.push({ t: tAt(id, u), crop: [60, 950, 960, 690], at: [(i % 5) * 230.4, y + Math.floor(i / 5) * 166], sc: 0.24 }));
  const HT = Math.ceil(y + 3 * 166);
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  const dir = mkdtempSync(`${tmpdir()}/slots-`), pg = await b.newPage({ viewport: { width: W, height: H } });
  let html = "";
  for (let i = 0; i < CELLS.length; i++) {
    const c = CELLS[i];
    writeFileSync(`${dir}/f.html`, `<body style="margin:0">${draw(c.t)}</body>`);
    await pg.goto(`file://${dir}/f.html`, { waitUntil: "load" });
    const png = (await pg.screenshot({ type: "jpeg", quality: 90 })).toString("base64");
    if (process.env.SLOTS_BIG) writeFileSync(`${process.env.SLOTS_BIG}/slots-${i}.jpg`, Buffer.from(png, "base64"));
    const [sx, sy, sw, sh] = c.crop;
    html += `<div style="position:absolute;left:${c.at[0]}px;top:${c.at[1]}px;width:${sw * c.sc}px;height:${sh * c.sc}px;overflow:hidden"><img src="data:image/jpeg;base64,${png}" style="position:absolute;left:${-sx * c.sc}px;top:${-sy * c.sc}px;width:${W * c.sc}px"></div>`;
  }
  const pg2 = await b.newPage({ viewport: { width: 1200, height: HT } });
  writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:#d9cfc0">${html}</body>`);
  await pg2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); mkdirSync(dirname(out), { recursive: true });
  await pg2.screenshot({ path: out, type: "jpeg", quality: 90 }); await b.close(); console.log(out, 1200, HT);
}

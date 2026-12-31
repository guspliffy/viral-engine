// Folklore stock cast: the BLACK-EYED siblings proof (K1, 21 Dec 2026): presets girl-june (11, 5.2 heads) + boy-sam (6, 4.6 heads) with the FINE finish ON
// (BEK_FINE=0 = the plain finish): front / 3/4 / profile / back, then each doing stand, walk, run, reach, sit, kneel, turn, lookUp, scream, hideFace, the 9 face states
// (close-ups), and both held by the kneeling father in the embrace (the garments in the embrace pose). One TIMELINE shot each. Plain wall + floor (no set).
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/bek-people.mjs     (also armcheck / legcheck / facecheck --every 0.1)
//   BEK_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/bek-people.mjs [dir]            -> siblings.jpg (bodies at k 60 / 100) + siblings-faces.jpg (June's 6 states at k 380,
//                                                                                          both faces, Sam from behind at 120 px beside a 260 px one)
import { logSurface } from "../../../contacts.mjs";
import { resetIds } from "../stock.mjs";
import { actor, play } from "../actions.mjs";
import { preset } from "../presets.mjs";
import { drawLayered } from "../layers.mjs";
import { embrace, drawEmbrace } from "../embrace.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1580;
const WALL = "#d9cfc0", FLOORC = "#b9a88f", GREY = "#6e655c";
const LIGHT = process.env.BEK_FINE === "0" ? undefined : { light: { from: [-0.86, -0.5], col: "#ffb45e", a: 0.4 } };
const june = preset("girl-june", { owner: "june", fine: LIGHT }), sam = preset("boy-sam", { owner: "sam", fine: LIGHT }), dad = preset("man-woodcutter", { owner: "dad", fine: LIGHT });
if (process.env.BEK_HS) sam.headScale = +process.env.BEK_HS;
const KJ = 88, KS = 70;   // June / Sam: px per stock head height (Sam's body is 0.8 of hers; his head is bigger for it through headScale)
const jA = actor(june, { dir: 1 }), sA = actor(sam, { dir: 1 });
const shadow = (x, k, w = 0.9) => `<ellipse cx="${x.toFixed(1)}" cy="${FLOOR}" rx="${(w * k).toFixed(1)}" ry="${(0.1 * k).toFixed(1)}" fill="#000" opacity="0.18"/>`;
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
const fig = (p, pose, x, k, yaw, y = FLOOR) => shadow(x, k) + drawLayered(p, pose, { x, y, k, yaw, on: "floor" });

const SHOTS = [];
const views = (id, p, A, k) => SHOTS.push({ id, dur: 1.5, f: () => [[0, "front"], [35, "3/4"], [90, "profile"], [180, "back"]].map(([yaw, nm], i) => { const x = 135 + i * 270; return fig(p, A.rest(0).pose, x, k, yaw) + label(nm, x, FLOOR + 46); }).join("") });
views("june-views", june, jA, 120); views("sam-views", sam, sA, 150);
const act = (id, p, A, k, name, o = {}) => { const clip = A[name](...(o.args ?? [])), x0 = o.x0 ?? 540; SHOTS.push({ id, dur: clip.dur + 0.15, f: (u) => { const s = play(u, clip); return fig(p, s.pose, x0 + s.x * k, k, s.yaw); } }); };
for (const [tag, p, A, k] of [["june", june, jA, KJ], ["sam", sam, sA, KS]]) for (const a of ["stand", "walk", "run", "reach", "sit", "kneel", "turn", "lookUp", "scream", "hideFace"]) act(`${tag}.${a}`, p, A, k, a);
// the nine face states, one close-up head + shoulders at a time (k 300): each state 0.4 s (joy 1.2 s: its tears roll), first at yaw 0, then at yaw 35
const FACES = [["calm", "calm", 0.4], ["fear", "fear", 0.4], ["wide", "wide", 0.4], ["talk", { state: "talk", talk: 0.6 }, 0.4], ["shout", "shout", 0.4], ["tearful", "tearful", 0.4], ["shut", "fakeSleep", 0.4], ["joy", (u) => ({ state: "joy", tear: u }), 1.2], ["press", "press", 0.4]];
const FDUR = FACES.reduce((a, f) => a + f[2], 0);
for (const [tag, p, A] of [["june", june, jA], ["sam", sam, sA]]) for (const yaw of [0, 35]) SHOTS.push({ id: `${tag}.faces${yaw}`, dur: FDUR, f: (u) => {
  const k = 300; let t1 = 0, st = FACES[0];
  for (const f of FACES) { if (u < t1 + f[2]) { st = f; break; } t1 += f[2]; st = f; }
  const ex = typeof st[1] === "function" ? st[1](u - t1) : st[1];
  return drawLayered(p, { ...A.stand(2).pose, expr: ex }, { x: 540, y: 560 + 4.5 * k, k, yaw }) + label(`${st[0]} ${yaw}`, 540, 1300, 40); } });
// held in the embrace: kneeling father + June / Sam as the child (phases kneel -> clutch, yaw 35; then the back view)
const dA = actor(dad, { dir: 1 }), KR = { june: 0.94, sam: 0.8 };
for (const [tag, p, A] of [["june", june, jA], ["sam", sam, sA]]) for (const [id, yaw, chain] of [["35", 35, [["kneel", 1.8], ["clutch", 0.8]]], ["180", 180, [["clutch", 1.0]]]]) {
  const dur = chain.reduce((a, c) => a + c[1], 0);
  SHOTS.push({ id: `${tag}.emb${id}`, dur: dur + 0.15, f: (u) => { u = Math.min(u, dur - 1e-6); let t0 = 0, s; for (const [ph, d] of chain) { if (u < t0 + d || ph === chain.at(-1)[0]) { s = embrace(dA, A, Math.max(0, u - t0), { phase: ph, yaw, kRatio: KR[tag] }); break; } t0 += d; } return shadow(540, 100, 1.2) + drawEmbrace(dad, p, s, { x: 540, y: FLOOR, k: 100, center: true }); } });
}
if (process.env.BEK_ONLY) SHOTS.splice(0, SHOTS.length, ...SHOTS.filter((q) => process.env.BEK_ONLY.split(",").includes(q.id)));   // a dev filter: BEK_ONLY=sam.emb35,june.walk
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

// the sheets (only when BEK_SHEET=1: the gates import this file without it)
if (process.env.BEK_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdirSync } = await import("node:fs");
  const dir = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/black-eyed/sheets", tag = process.env.BEK_TAG ?? "v1";
  const sheet = async (name, w, h, cells, bg = "#cdbd9f") => {
    resetIds(); let g = `<rect width="${w}" height="${h}" fill="${bg}"/>`;
    for (const c of cells) { globalThis.__HEADLOG = []; globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = []; g += c(); }
    const { chromium } = createRequire("/opt/node-tools/")("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: w, height: h } });
    await pg.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${g}</svg></body>`);
    mkdirSync(dir, { recursive: true }); const out = `${dir}/${name}-${tag}.jpg`; await pg.screenshot({ path: out, type: "jpeg", quality: 90 }); await b.close(); console.log(out);
  };
  const rest = (A) => A.stand(2).pose, YAWS = [0, 35, 90, 180], lab = (t, x, y) => label(t, x, y, 18);
  const bodies = [];
  YAWS.forEach((yaw, i) => { bodies.push(() => drawLayered(june, rest(jA), { x: 75 + i * 150, y: 330, k: 60, yaw, on: "floor" })); bodies.push(() => drawLayered(sam, rest(sA), { x: 675 + i * 150, y: 330, k: 50, yaw, on: "floor" })); });
  YAWS.forEach((yaw, i) => { bodies.push(() => drawLayered(june, rest(jA), { x: 75 + i * 150, y: 900, k: 105, yaw, on: "floor" })); bodies.push(() => drawLayered(sam, rest(sA), { x: 675 + i * 150, y: 900, k: 84, yaw, on: "floor" })); });
  bodies.push(() => lab("June", 300, 24) + lab("Sam", 900, 24));
  await sheet("siblings", 1200, 960, bodies);
  const faces = [], ST = [["calm", "calm"], ["fear", "fear"], ["talk", { state: "talk", talk: 0.6 }], ["shout", "shout"], ["tearful", "tearful"], ["joy + tears", { state: "joy", tear: 0.5 }]];
  ST.forEach(([nm, ex], i) => faces.push(() => { const k = 380, x = 100 + i * 200; return `<svg x="${i * 200}" y="0" width="200" height="230" viewBox="${x - 220} ${700 - 250} 440 506" overflow="hidden">${drawLayered(june, { ...rest(jA), expr: ex }, { x, y: 700 + 4.5 * k - 0, k, yaw: 0, on: "floor" })}</svg>`; }));
  ST.slice(0, 3).concat([["press", "press"], ["shut", "fakeSleep"], ["wide", "wide"]]).forEach(([nm, ex], i) => faces.push(() => { const k = 380, x = 100 + i * 200; return `<svg x="${i * 200}" y="240" width="200" height="230" viewBox="${x - 220} ${700 - 250} 440 506" overflow="hidden">${drawLayered(june, { ...rest(jA), expr: ex, head: { yaw: 35 } }, { x, y: 700 + 4.5 * k, k, yaw: 35, on: "floor" })}</svg>`; }));
  ST.forEach(([nm, ex], i) => faces.push(() => { const k = 330, x = 100 + i * 200; return `<svg x="${i * 200}" y="480" width="200" height="230" viewBox="${x - 220} ${700 - 250} 440 506" overflow="hidden">${drawLayered(sam, { ...rest(sA), expr: ex }, { x, y: 700 + 4.5 * k, k, yaw: 0, on: "floor" })}</svg>`; }));
  faces.push(() => drawLayered(sam, rest(sA), { x: 160, y: 1190, k: 24, yaw: 180, on: "floor" }) + drawLayered(sam, rest(sA), { x: 400, y: 1190, k: 52, yaw: 180, on: "floor" }) + drawLayered(june, rest(jA), { x: 640, y: 1190, k: 66, yaw: 180, on: "floor" }) + drawLayered(sam, rest(sA), { x: 900, y: 1190, k: 52, yaw: 35, on: "floor" }));
  await sheet("siblings-faces", 1200, 1200, faces);
  // the moves: one frame of every shot, cropped to the figures (6 columns), June then Sam
  const { chromium } = createRequire("/opt/node-tools/")("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
  const ids = []; for (const tg of ["june", "sam"]) for (const a of ["stand", "walk", "run", "reach", "sit", "kneel", "turn", "lookUp", "scream", "hideFace", "emb35", "emb180"]) ids.push(`${tg}.${a}`);
  const CWd = 200, CHt = 187; let cells = "";
  for (let i = 0; i < ids.length; i++) {
    const sh = SHOTS.find((q) => q.id === ids[i]), t = sh.at + sh.dur * (ids[i].endsWith("kneel") || ids[i].endsWith("sit") ? 0.8 : ids[i].endsWith("emb35") ? 0.95 : 0.5);
    await pg.setContent(`<body style="margin:0">${draw(t)}</body>`);
    const img = (await pg.screenshot({ type: "jpeg", quality: 88, clip: { x: 190, y: 1040, width: 700, height: 600 } })).toString("base64");
    cells += `<img src="data:image/jpeg;base64,${img}" style="position:absolute;left:${(i % 6) * CWd}px;top:${Math.floor(i / 6) * CHt * 1.0}px;width:${CWd}px;height:${CHt * 0.857 * 1.167}px;outline:1px solid #888">`;
  }
  const pg2 = await b.newPage({ viewport: { width: 1200, height: 4 * CHt } });
  await pg2.setContent(`<body style="margin:0;background:#222">${cells}</body>`); const out = `${dir}/siblings-moves-${tag}.jpg`; await pg2.screenshot({ path: out, type: "jpeg", quality: 90 }); await b.close(); console.log(out);
}

// Hand of Glory: thief + father proof (T-HOG-F, DESIGN.md 2, 3.2, 6). A BOARD (W, H, FPS, TIMELINE, DUR, draw) for the gates, and the PNG sheets when run:
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/hand-of-glory/proof/thief-proof.mjs      (armcheck / legcheck / facecheck --every 0.1 the same)
//   node storyboards/series/legend/hand-of-glory/proof/thief-proof.mjs [views|strips|father ...]
//     -> thief-views.png   thief at yaw 0 / 35 / 90 / 180, granny (top) and man (bottom), k 300
//     -> thief-strips.png  walk (centred), kneel: 8 frames each, k 110;  thief-reach.png  reach holding the lit Hand: 5 frames, k 200
//     -> hand-light-people.png  the Hand's light on a person: blobs + rim (gloryRim) + lit face side (gloryFace), father at k 300
//     -> father-views.png  father at yaw 0 / 90, k 300 + sit asleep -> snap awake, k 150
// Shots: thief stand, walk, turn, lookUp (the man face comes with the head lifting), reach (Hand in `held`, knife 0.6), kneel (knife 1); father stand, turn, sit.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname } from "node:path";
import { makeStock, drawStock, resetIds } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface, heldProp } from "../../../../../tools/svg2d/lib/contacts.mjs";
import { handOfGlory, gloryRim, gloryFace, HOLD_AT } from "../../../../../tools/svg2d/lib/folklore/cast/hand-of-glory.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "", FLOOR = 1700;
const WALL = "#4a3552", WARM = "#7d4a52", BOARDS = "#3a2a3a", GREY = "#e6dccb";
const thief = makeStock("man", { owner: "thief", head: "square", hair: "bonnet", face: "powder", garment: "gown", palette: "soot" });
const father = makeStock("man", { owner: "father", head: "round", hair: "nightcap", face: "beard", garment: "nightshirt", palette: "linen" });
// k 84 = the scale the stock actions were approved at (stock/proof/board.mjs): the *_POP limits are in px, so the same walk / turn / kneel / sit at
// k 200 trips ARM_POP / LEG_POP (measured 10 Dec: ankle 130 px in 1/12 s in the walk). The sheets below draw the same poses at k 110-300.
const TH = { person: thief, A: actor(thief, { dir: 1 }), k: 84, x: 470 }, FA = { person: father, A: actor(father, { dir: 1 }), k: 84, x: 500 };
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
// granny = watched: nod +14 (rest stand is +8), tilt 4; the man face needs no flag: it follows the nod (man.mjs manOf)
const granny = (p) => ({ ...p, head: { ...(p.head ?? {}), nod: (p.head?.nod ?? 0) + 6, tilt: 4 } });
const asMan = (p) => ({ ...p, head: { ...(p.head ?? {}), nod: -6, tilt: 0 } });
const LOGS = ["__ARMLOG", "__LEGLOG", "__HANDLOG", "__HEADLOG", "__FOOTLOG", "__PROPLOG", "__SURFLOG"];
// a dry draw: where the figure's hands and head are (logs put back, so the gates see every limb once)
function probe(person, pose, at) {
  const keep = LOGS.map((n) => [n, globalThis[n]]); for (const n of LOGS) globalThis[n] = [];
  drawStock(person, pose, at);
  const hands = globalThis.__HANDLOG.filter((e) => e.owner?.startsWith(person.owner + ".")), head = globalThis.__HEADLOG.at(-1)?.head;
  for (const [n, v] of keep) globalThis[n] = v;
  return { hands, head };
}
// the thief with the Hand in his reaching fist: Hand first, the figure (its grip mitten over the rag), flames last; the Hand's light under both
function withHand(m, pose, at, t, w, fire = "lit4") {
  const far = probe(m.person, pose, at).hands.sort((a, b) => Math.abs(b.grip[0] - at.x) - Math.abs(a.grip[0] - at.x))[0], S = far.owner.split(".")[1];
  const p2 = { ...pose, knife: 0.6 * w, hands: { ...pose.hands, [S]: { ...pose.hands[S], pose: w > 0.15 ? "grip" : "open" } } }, pr = probe(m.person, p2, at), g = pr.hands.find((e) => e.owner === far.owner).grip;
  if (w <= 0.15) return { light: "", svg: drawStock(m.person, p2, at) };
  const Lh = 0.9 * at.k, hp = heldProp({ id: "glory", hand: { grip: g, ang: 0 }, by: far.owner, grip: [HOLD_AT[0] * Lh, -HOLD_AT[1] * Lh], k: 1, turn: false });   // the stock mitten grips the lower rag
  const Hd = handOfGlory({ x: hp.x, y: hp.y, L: Lh, state: "held", fire, t, id: "hg" + Math.round(t * 30) });
  const fig = gloryRim(drawStock(m.person, p2, at), { id: "rim" + Math.round(t * 30), at: pr.head, from: Hd.flameRow, k: at.k, level: Hd.level, reach: 3 * at.k });
  return { light: Hd.light, svg: Hd.back + fig + gloryFace({ id: "gf" + Math.round(t * 30), head: pr.head, k: at.k, from: Hd.flameRow, level: Hd.level }) + Hd.front };
}
function stool(m) {
  const sw = m.A.seatW(), k = m.k, cx = m.x + sw[0] * k, top = FLOOR - sw[1] * k, hw = 0.55 * k, th = 0.13 * k, lw = 0.09 * k; let s = "";
  for (const lx of [-0.42, 0.42, -0.2, 0.24]) s += `<rect x="${(cx + lx * k - lw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${lw.toFixed(1)}" height="${(FLOOR - top).toFixed(1)}" fill="#6a4128" stroke="#2a1c22" stroke-width="${(0.02 * k).toFixed(1)}"/>`;
  return s + `<rect x="${(cx - hw).toFixed(1)}" y="${(top - th).toFixed(1)}" width="${(2 * hw).toFixed(1)}" height="${th.toFixed(1)}" rx="${(0.04 * k).toFixed(1)}" fill="#8a5a3a" stroke="#2a1c22" stroke-width="${(0.025 * k).toFixed(1)}"/>`;
}
// father asleep on the seat (nod +20, lids shut, beard notch open, tassel forward), snapping awake 2.6 s into the sit
const WAKE = 2.6;
const sleeper = (p, u) => { const a = clamp((u - WAKE) * 30 / 5), aw = a * a * (3 - 2 * a), sat = clamp(p.cloth?.sit ?? 1), n0 = p.head?.nod ?? 8, asleep = n0 + (20 - n0) * sat; return { ...p, head: { ...(p.head ?? {}), nod: asleep + (-4 - asleep) * aw * (1 + 0.15 * Math.sin(aw * Math.PI)) * (u < WAKE + 1 ? 1 : 0) + (u >= WAKE + 1 ? (n0 - asleep) : 0) }, tailSide: 1, tail: 10 * Math.sin(aw * Math.PI), expr: { state: "calm", blink: u < WAKE ? 1 : clamp(1 - (u - WAKE) * 15), talk: u < WAKE ? 0.12 : 0 } }; };

const SHOTS = [], shot = (id, m, clip, o = {}) => SHOTS.push({ id, m, clip, ...o });
shot("thief.stand", TH, TH.A.stand(2.4), { fix: granny });
shot("thief.walk", TH, TH.A.walk(2), { fix: granny });
shot("thief.turn", TH, TH.A.turn(), { fix: granny });
shot("thief.lookUp", TH, TH.A.lookUp(2.4));
shot("thief.reach", TH, TH.A.reach(2.6), { fix: granny, held: true });
shot("thief.kneel", TH, TH.A.kneel(), { fix: asMan });
shot("father.stand", FA, FA.A.stand(2.0));
shot("father.turn", FA, FA.A.turn());
shot("father.sit", FA, FA.A.sit(4.2), { fix: sleeper, sit: true });
export const TIMELINE = [];
{ let t0 = 0; for (const s of SHOTS) { s.at = t0; s.end = t0 + s.clip.dur + 0.15; TIMELINE.push({ id: s.id, at: +s.at.toFixed(3), end: +s.end.toFixed(3) }); t0 = s.end; } }
export const DUR = +SHOTS.at(-1).end.toFixed(3);
const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);
const wallBg = (w, h, fy) => `<rect width="${w}" height="${h}" fill="${WALL}"/><path d="M${w * 0.1},${fy} L${w * 0.2},${fy * 0.2} L${w * 0.8},${fy * 0.12} L${w * 0.92},${fy} Z" fill="${WARM}"/><rect y="${fy}" width="${w}" height="${h - fy}" fill="${BOARDS}"/>`;
// one figure of a shot at shot time u (also used by the strips)
function figure(sh, u, x0, fy, k, centred = false) {
  const s = play(u, sh.clip), pose = sh.fix ? sh.fix(s.pose, u) : s.pose, at = { x: x0 + s.x * k, y: fy, k, yaw: s.yaw, on: "floor" };
  if (centred) at.x += x0 - probe(sh.m.person, pose, at).head[0];   // strips: the head stays on the cell's centre line
  if (sh.held) { const dur = sh.clip.dur, w = clamp(Math.min((u - 0.25) / 0.75, (dur - 0.2 - u) / 0.75)); return withHand({ ...sh.m, k }, pose, at, sh.at + u, w * w * (3 - 2 * w)); }
  return { light: "", svg: drawStock(sh.m.person, pose, at) };
}
export function draw(t) {
  resetIds();
  const sh = shotAt(t), u = Math.min(t - sh.at, sh.clip.dur), m = sh.m;
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  const f = figure(sh, u, m.x, FLOOR, m.k);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${wallBg(W, H, FLOOR)}${f.light}${sh.sit ? stool(m) : ""}${f.svg}</svg>`;
}

// ---------------------------------------------------------------- the PNG sheets (only when run as a script)
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const require = createRequire(import.meta.url);
  let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
  const OUT = dirname(fileURLToPath(import.meta.url)), want = process.argv.slice(2), jobs = [];
  const label = (s, x, y, sz = 30) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${s}</text>`;
  const still = (m, fix, yaw, x, fy, k) => { const s = play(0.3, m.A.stand(2.4)); return drawStock(m.person, fix ? fix(s.pose, 0) : s.pose, { x, y: fy, k, yaw, on: "floor" }); };
  if (!want.length || want.includes("views")) {
    const CW = 1000, CH = 2260, K = 300, fy = CH - 60; resetIds(); let g = wallBg(4 * CW, 2 * CH, 2 * CH);
    [granny, asMan].forEach((fix, r) => [0, 35, 90, 180].forEach((yaw, i) => { g += `<rect x="${i * CW}" y="${r * CH + fy}" width="${CW}" height="60" fill="${BOARDS}"/>` + still(TH, fix, yaw, i * CW + CW / 2, r * CH + fy, K) + label(`${r ? "man (nod -6)" : "granny (nod +14, tilt 4)"}  yaw ${yaw}  k ${K}`, i * CW + 20, r * CH + 50); }));
    jobs.push(["thief-views.png", 4 * CW, 2 * CH, g]);
  }
  if (!want.length || want.includes("strips")) {
    const CW = 330, CH = 880, K = 110, fy = CH - 40; resetIds(); let g = wallBg(8 * CW, 2 * CH, 2 * CH);
    ["thief.walk", "thief.kneel"].forEach((id, r) => { const sh = SHOTS.find((s) => s.id === id);
      for (let i = 0; i < 8; i++) { const u = (sh.clip.dur * (i + 0.5)) / 8, f = figure(sh, u, i * CW + 165, r * CH + fy, K, true); g += `<svg x="${i * CW}" y="${r * CH}" width="${CW}" height="${CH}" viewBox="${i * CW} ${r * CH} ${CW} ${CH}"><rect x="${i * CW}" y="${r * CH + fy}" width="${CW}" height="40" fill="${BOARDS}"/>${f.light}${f.svg}</svg>` + label(`${id.split(".")[1]} ${u.toFixed(2)} s`, i * CW + 10, r * CH + 26, 18); } });
    jobs.push(["thief-strips.png", 8 * CW, 2 * CH, g]);
  }
  if (!want.length || want.includes("reach")) {
    const CW = 960, CH = 1640, K = 200, fy = CH - 60, sh = SHOTS.find((s) => s.id === "thief.reach"); resetIds(); let g = wallBg(5 * CW, CH, CH);
    for (let i = 0; i < 5; i++) { const u = (sh.clip.dur * (i + 0.5)) / 5, f = figure(sh, u, i * CW + 200, fy, K); g += `<svg x="${i * CW}" y="0" width="${CW}" height="${CH}" viewBox="${i * CW} 0 ${CW} ${CH}"><rect x="${i * CW}" y="${fy}" width="${CW}" height="60" fill="${BOARDS}"/>${f.light}${f.svg}</svg>` + label(`reach ${u.toFixed(2)} s`, i * CW + 14, 40); }
    jobs.push(["thief-reach.png", 5 * CW, CH, g]);
  }
  if (!want.length || want.includes("light")) {   // the Hand 0.7 hh from a face: light blobs under the figure, rim on the contour that faces it, the lit face side
    const CW = 1100, CH = 1100, K = 300; resetIds(); let g = "";
    [[-1, "lit4"], [1, "blaze"]].forEach(([side, fire], i) => { const s = play(0.3, FA.A.stand(2.4)), at = { x: i * CW + CW / 2 - side * 120, y: CH + 5.2 * K - 80, k: K, yaw: side * 35, on: "floor" }, pr = probe(FA.person, s.pose, at);
      const Hd = handOfGlory({ x: pr.head[0] + side * 0.85 * K, y: pr.head[1] + 0.95 * K, L: 0.9 * K, state: fire, t: 1.2 + i, id: "lp" + i });
      const fig = gloryRim(drawStock(FA.person, s.pose, at), { id: "lr" + i, at: pr.head, from: Hd.flameRow, k: K, level: Hd.level }) + gloryFace({ id: "lf" + i, head: pr.head, k: K, from: Hd.flameRow, level: Hd.level });
      g += `<svg x="${i * CW}" y="0" width="${CW}" height="${CH}" viewBox="${i * CW} 0 ${CW} ${CH}"><rect x="${i * CW}" width="${CW}" height="${CH}" fill="#33295a"/>${Hd.light}${fig}${Hd.back}${Hd.front}</svg>` + label(`${fire}: light blobs + gloryRim + gloryFace, k ${K}`, i * CW + 14, 40); });
    jobs.push(["hand-light-people.png", 2 * CW, CH, g]);
  }
  if (!want.length || want.includes("father")) {
    const CW = 1000, CH = 2200, K = 300, fy = CH - 60, SW = 620, SH2 = CH / 2, KS = 150; resetIds(); let g = wallBg(2 * CW + 2 * SW, CH, CH);
    [0, 90].forEach((yaw, i) => { g += `<rect x="${i * CW}" y="${fy}" width="${CW}" height="60" fill="${BOARDS}"/>` + still(FA, null, yaw, i * CW + CW / 2, fy, K) + label(`father  yaw ${yaw}  k ${K}`, i * CW + 20, 50); });
    const sh = SHOTS.find((s) => s.id === "father.sit");
    [1.8, WAKE + 2 / 30, WAKE + 5 / 30, WAKE + 0.6].forEach((u, i) => { const x0 = 2 * CW + (i % 2) * SW, y0 = Math.floor(i / 2) * SH2, m = { ...FA, k: KS, x: x0 + 250 }, s = play(u, sh.clip), fl = y0 + SH2 - 40, sw = m.A.seatW();
      const st = stool(m).replaceAll(String(FLOOR), "FLOORX");   // the stool is drawn for the board floor: redo it at this cell's floor
      const cx = m.x + sw[0] * KS, top = fl - sw[1] * KS;
      g += `<rect x="${x0}" y="${fl}" width="${SW}" height="40" fill="${BOARDS}"/><rect x="${cx - 0.55 * KS}" y="${top - 0.13 * KS}" width="${1.1 * KS}" height="${0.13 * KS}" rx="6" fill="#8a5a3a" stroke="#2a1c22" stroke-width="3"/><rect x="${cx - 0.45 * KS}" y="${top}" width="${0.09 * KS}" height="${fl - top}" fill="#6a4128" stroke="#2a1c22" stroke-width="3"/><rect x="${cx + 0.36 * KS}" y="${top}" width="${0.09 * KS}" height="${fl - top}" fill="#6a4128" stroke="#2a1c22" stroke-width="3"/>`
        + drawStock(FA.person, sleeper(s.pose, u), { x: m.x + s.x * KS, y: fl, k: KS, yaw: s.yaw, on: "floor" }) + label(`sit ${u.toFixed(2)} s ${u < WAKE ? "(asleep)" : "(snap awake)"}`, x0 + 14, y0 + 40, 22); void st; });
    jobs.push(["father-views.png", 2 * CW + 2 * SW, CH, g]);
  }
  const browser = await chromium.launch();
  for (const [file, w, h, g] of jobs) {
    const pg = await browser.newPage({ viewport: { width: w, height: h } });
    await pg.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${g}</svg></body>`);
    writeFileSync(`${OUT}/${file}`, await pg.screenshot({ type: "png" })); await pg.close(); console.log("wrote", `${OUT}/${file}`, `${w}x${h}`);
  }
  await browser.close();
}

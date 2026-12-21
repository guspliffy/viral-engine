// Folklore stock cast: the PAINTED SKIN proof (K2, 11 Dec 2026): presets girl-loops, servant-brown, scholar-blue, wife-pine, taoist-grey, beggar-rags
// next to the stock woman (line-up front + 3/4), each preset in 4 views, action `strike` standing (man with a stick, elder with a sword) and seated,
// layer splitCorner 0 -> 1 close-up (girl), layer greenWrist 0 -> 1 close-up (servant reach). Plain wall + floor. One TIMELINE shot each.
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/presets-pskin.mjs      (also armcheck / legcheck / facecheck --every 0.1)
//   PSKIN_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/presets-pskin.mjs [outDir]      -> stock-presets.jpg (line-up + split close-up), -views.jpg, -strike.jpg
import { logSurface } from "../../../contacts.mjs";
import { makeStock, resetIds } from "../stock.mjs";
import { actor, play } from "../actions.mjs";
import { preset } from "../presets.mjs";
import { drawLayered } from "../layers.mjs";
import { holdProp } from "../hold.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1580;
const WALL = "#d9cfc0", FLOORC = "#b9a88f", GREY = "#6e655c";
const NAMES = ["girl-loops", "wife-pine", "servant-brown", "scholar-blue", "taoist-grey", "beggar-rags"];
const P = Object.fromEntries(NAMES.map((n) => [n, preset(n, { owner: n })])); P.stock = makeStock("woman", { owner: "stock" });
const KF = (name) => (name === "taoist-grey" ? 1.06 : 1);   // the Taoist stands at 1.06 x
const A = Object.fromEntries(Object.keys(P).map((n) => [n, actor(P[n], { dir: 1 })]));
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
const shadow = (x, k, y = FLOOR, w = 0.9) => `<ellipse cx="${x.toFixed(1)}" cy="${y}" rx="${(w * k).toFixed(1)}" ry="${(0.1 * k).toFixed(1)}" fill="#000" opacity="0.18"/>`;
const fig = (name, pose, x, k, yaw, y = FLOOR, on = "floor") => shadow(x, k * KF(name), y) + drawLayered(P[name], pose, { x, y, k: k * KF(name), yaw, on });
// props for the proof only (a prop file is out of scope): a staff and a straight sword, drawn up from the grip, turning with the hand
const staff = (k) => ({ id: "stick", grip: [0, 0.3 * k], k: 1, turn: true, draw: (x, y, r) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${r.toFixed(1)})"><rect x="${-0.045 * k}" y="${-1.9 * k}" width="${0.09 * k}" height="${2.2 * k}" rx="${0.04 * k}" fill="#8a6038" stroke="#2a1d16" stroke-width="2"/></g>` });
const sword = (k) => ({ id: "sword", grip: [0, 0.1 * k], k: 1, turn: true, draw: (x, y, r) => {   // X2: the peach-wood sword of the props sheet: blade 0.11 hh wide #c8935a / #9a6a3c, carved guard, red-wound hilt
  const bw = 0.055 * k, ink = 'stroke="#2a1d16" stroke-width="2" stroke-linejoin="round"';
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${r.toFixed(1)})"><rect x="${-0.035 * k}" y="${-0.12 * k}" width="${0.07 * k}" height="${0.42 * k}" fill="#7a3a2a" ${ink}/>`
    + [0, 1, 2, 3].map((i) => `<path d="M${-0.035 * k},${(0.0 + i * 0.07) * k} l${0.07 * k},${0.03 * k}" stroke="#b8334a" stroke-width="${0.03 * k}" fill="none"/>`).join("")
    + `<path d="M${-0.16 * k},${-0.12 * k} q${0.04 * k},${-0.08 * k} ${0.1 * k},${-0.05 * k} l${0.12 * k},0 q${0.06 * k},${-0.03 * k} ${0.1 * k},${0.05 * k} q${-0.1 * k},${0.04 * k} ${-0.16 * k},${0.02 * k} l${-0.04 * k},0 q${-0.06 * k},${0.02 * k} ${-0.16 * k},${-0.02 * k} Z" fill="#9a6a3c" ${ink}/>`
    + `<path d="M${-bw},${-0.17 * k} L${-bw * 0.9},${-1.55 * k} L0,${-1.75 * k} L${bw * 0.9},${-1.55 * k} L${bw},${-0.17 * k} Z" fill="#c8935a" ${ink}/><path d="M0,${-0.18 * k} L${bw * 0.9},${-1.55 * k} L0,${-1.74 * k} Z" fill="#9a6a3c"/>`
    + `<path d="M${-bw * 0.3},${-0.3 * k} L${-bw * 0.3},${-1.45 * k}" stroke="#e3b887" stroke-width="${0.012 * k}" fill="none"/></g>`; } });

const SHOTS = [];
// line-up: the stock woman + the six, front (top row) and 3/4 (bottom row), one head height k 52 for everybody
const LU = ["stock", ...NAMES];
SHOTS.push({ id: "lineup", dur: 1.5, crop: [0, 30, 1080, 880], f: () => [[0, 440, "front"], [35, 870, "3/4"]].map(([yaw, fy, nm]) => LU.map((n, i) => {
  const x = 77 + i * 154, pose = A[n].rest(0).pose;
  return fig(n, pose, x, 52, yaw, fy, `floor${fy}`) + (i === 0 ? label(nm, 40, fy + 28, 18) : "");
}).join("") + LU.map((n, i) => label(n, 77 + i * 154, fy + 52, 13)).join("")).join("") });
// each preset in 4 views
for (const n of NAMES) SHOTS.push({ id: `views-${n}`, dur: 1.5, crop: [0, FLOOR - 650, 1080, 720], f: () => [[0, "front"], [35, "3/4"], [90, "profile"], [180, "back"]].map(([yaw, nm], i) => {
  const x = 135 + i * 270; return fig(n, A[n].rest(0).pose, x, 88, yaw) + label(nm, x, FLOOR + 46);
}).join("") + label(n, 540, FLOOR + 62, 30) });
// strike: man with a staff, elder with a sword, standing and seated (the person centred at 540)
// X2: the madman sits on an UPTURNED BASKET 1.8 hh high (proof-only prop: a round basket turned over, 2 tone weave, drawn behind him at the seat point A.seatW())
const basket = (cx, k) => { const h = 1.8 * k, wb = 1.0 * k, wt = 0.82 * k, top = FLOOR - h; let g = `<ellipse cx="${cx.toFixed(1)}" cy="${FLOOR}" rx="${wb * 1.05}" ry="${0.1 * k}" fill="#000" opacity="0.18"/>`;
  g += `<path d="M${cx - wb},${FLOOR} L${cx - wt},${top} A${wt},${0.22 * k} 0 0 1 ${cx + wt},${top} L${cx + wb},${FLOOR} A${wb},${0.12 * k} 0 0 1 ${cx - wb},${FLOOR} Z" fill="#8a6a3c" stroke="#2a1d16" stroke-width="3"/>`;
  for (let i = 0; i < 6; i++) { const y0 = top + (i / 6) * h, y1 = top + ((i + 1) / 6) * h, a0 = wt + (wb - wt) * (i / 6), a1 = wt + (wb - wt) * ((i + 1) / 6); if (i % 2) g += `<path d="M${cx - a0},${y0} L${cx + a0},${y0} L${cx + a1},${y1} L${cx - a1},${y1} Z" fill="#6b4f2a"/>`; }
  for (let i = -3; i <= 3; i++) g += `<path d="M${cx + i * wt / 3.5},${top} L${cx + i * wb / 3.5},${FLOOR}" stroke="#4a3520" stroke-width="2" fill="none"/>`;
  return g + `<ellipse cx="${cx.toFixed(1)}" cy="${top}" rx="${wt}" ry="${0.22 * k}" fill="#a88450" stroke="#2a1d16" stroke-width="3"/><ellipse cx="${cx.toFixed(1)}" cy="${top}" rx="${wt * 0.5}" ry="${0.11 * k}" fill="none" stroke="#6b4f2a" stroke-width="2"/>`; };
const strike = (id, n, prop, seated) => { const k0 = 100 * KF(n), clip = A[n].strike({ seated, seat: seated && n === "beggar-rags" ? 1.8 : undefined }), k = k0, x0 = 540, sx = seated && n === "beggar-rags" ? A[n].seatW()[0] * k : 0; SHOTS.push({ id, dur: clip.dur + 0.1, f: (u) => {
  const s = play(u, clip), pose = s.pose, at = { x: x0 + s.x * k, y: FLOOR, k, yaw: s.yaw, on: "floor" };
  return (seated && n === "beggar-rags" ? basket(x0 + sx, k) : shadow(at.x, k, FLOOR)) + drawLayered(P[n], pose, at) + holdProp(P[n], pose, at, "L", prop(k)).svg; } }); };
strike("strike-man", "beggar-rags", staff, false); strike("strike-elder", "taoist-grey", sword, false);
strike("strike-man-seated", "beggar-rags", staff, true); strike("strike-elder-seated", "taoist-grey", sword, true);
// close-ups: splitCorner 0 -> 1 in 14 f (the girl, k 900 so the tear is 90 px long), greenWrist 0 -> 1 in 14 f (the servant's reach, k 1760 so the wrist is 300 px wide)
const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const girlY = (k) => 900 + P["girl-loops"].fig.P.head * k;
SHOTS.push({ id: "split", dur: 1.6, crop: [620, 930, 420, 420], f: (u) => { const s = play(0, A["girl-loops"].stand(2)), pose = { ...s.pose, split: ease((u - 0.3) / (14 / 30)) };
  return drawLayered(P["girl-loops"], pose, { x: 540, y: girlY(900), k: 900, yaw: 10 }); } });
const wristAt = (person, pose, at, S) => {
  const names = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"], keep = names.map((a) => (Array.isArray(globalThis[a]) ? globalThis[a].length : -1)), at2 = { ...at, on: undefined };
  const R = person.fig.solve(person.def.pose ? person.def.pose(pose, at2) : pose, at2);
  names.forEach((a, i) => { if (keep[i] >= 0 && Array.isArray(globalThis[a])) globalThis[a].length = keep[i]; });
  return R.P["wrist" + S];
};
SHOTS.push({ id: "wrist", dur: 1.6, crop: [190, 610, 700, 700], f: (u) => {
  const n = "servant-brown", k = 1760, clip = A[n].reach(2.6), s = play(1.2, clip)   /* the arm is held at the reach, only the sleeve moves */, far = "L", pose = { ...s.pose, sleeveBack: ease((u - 0.3) / (14 / 30)), sleeveArm: far };
  const at0 = { x: 0, y: 0, k, yaw: s.yaw }, w = wristAt(P[n], pose, at0, far);
  return drawLayered(P[n], pose, { x: 540 - w[0], y: 960 - w[1], k, yaw: s.yaw }); } });
// the hand end of the same reach (k 800: wrist, rim, mitten and the 2 nail-tips)
SHOTS.push({ id: "wristHand", dur: 1.6, crop: [200, 700, 900, 520], f: (u) => {
  const n = "servant-brown", k = 800, clip = A[n].reach(2.6), s = play(1.2, clip), far = "L", pose = { ...s.pose, sleeveBack: 1, sleeveArm: far };
  const at0 = { x: 0, y: 0, k, yaw: s.yaw }, w = wristAt(P[n], pose, at0, far);
  return drawLayered(P[n], pose, { x: 540 - w[0], y: 960 - w[1], k, yaw: s.yaw }); } });
export const TIMELINE = []; let t0 = 0;
for (const s of SHOTS) { s.at = t0; s.end = t0 + s.dur; TIMELINE.push({ id: s.id, at: +t0.toFixed(3), end: +s.end.toFixed(3) }); t0 += s.dur; }
export const DUR = +t0.toFixed(3);
export const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);

export function draw(t) {
  resetIds();
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  for (const fy of [440, 870]) logSurface({ id: `floor${fy}`, a: [0, fy], b: [W, fy] });   // the two line-up rows
  const sh = shotAt(t), u = Math.min(sh.dur - 1e-6, t - sh.at);
  const bg = `<rect width="${W}" height="${H}" fill="${WALL}"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${FLOORC}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bg}${sh.f(u)}${label(sh.id, 540, 60, 30)}</svg>`;
}

// the sheets (only when PSKIN_SHEET=1: the gates import this file without it)
if (process.env.PSKIN_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/painted-skin/sheets";
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch(), dir = mkdtempSync(`${tmpdir()}/pskin-`);
  const pg = await b.newPage({ viewport: { width: W, height: H } });
  const shot = async (id, u) => { const s = SHOTS.find((q) => q.id === id); writeFileSync(`${dir}/f.html`, `<body style="margin:0">${draw(s.at + Math.min(u, s.dur - 0.01))}</body>`);
    await pg.goto(`file://${dir}/f.html`, { waitUntil: "load" }); return { img: (await pg.screenshot({ type: "jpeg", quality: 90 })).toString("base64"), crop: s.crop ?? [0, 0, W, H] }; };
  // a cell: the shot's crop scaled to (cw x ch) at (x, y)
  const cell = (s, x, y, cw, ch) => { const [cx, cy, w, h] = s.crop, sc = Math.min(cw / w, ch / h); return `<div style="position:absolute;left:${x}px;top:${y}px;width:${cw}px;height:${ch}px;overflow:hidden"><img src="data:image/jpeg;base64,${s.img}" style="position:absolute;left:${-cx * sc}px;top:${-cy * sc}px;width:${W * sc}px;height:${H * sc}px"></div>`; };
  const sheet = async (name, w, h, cells) => { const p2 = await b.newPage({ viewport: { width: w, height: h } }); writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:#222">${cells}</body>`);
    await p2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); mkdirSync(out, { recursive: true }); await p2.screenshot({ path: `${out}/${name}`, type: "jpeg", quality: 90 }); console.log(`${out}/${name}`); await p2.close(); };
  // 1. line-up + split close-up row
  let c = cell(await shot("lineup", 0.5), 0, 0, 1200, 980);
  for (let i = 0; i < 4; i++) c += cell(await shot("split", [0.2, 0.5, 0.65, 1.2][i]), i * 300, 980, 300, 220);
  await sheet("stock-presets.jpg", 1200, 1200, c);
  // 2. views: 2 presets side by side per row
  c = ""; for (let i = 0; i < 6; i++) c += cell(await shot(`views-${NAMES[i]}`, 0.5), (i % 2) * 600, Math.floor(i / 2) * 400, 600, 400);
  await sheet("stock-presets-views.jpg", 1200, 1200, c);
  // 3. strike: man standing / elder seated, 6 frames each; greenWrist close-up 4 frames
  const T = [0.1, 0.27, 0.45, 0.55, 0.67, 0.9], TS = [0.5, 1.2, 1.4, 1.47, 1.53, 1.9]; c = "";
  for (let i = 0; i < 6; i++) { const s = await shot("strike-man", T[i]); s.crop = [140, FLOOR - 900, 800, 1000]; c += cell(s, i * 200, 0, 200, 250); }
  const base = 0.45 + 1.2 + 0.4;
  for (let i = 0; i < 6; i++) { const s = await shot("strike-man-seated", base + TS[i]); s.crop = [140, FLOOR - 900, 800, 1000]; c += cell(s, i * 200, 250, 200, 250); }
  for (let i = 0; i < 6; i++) { const s = await shot("strike-elder", T[i]); s.crop = [140, FLOOR - 900, 800, 1000]; c += cell(s, i * 200, 500, 200, 250); }
  for (let i = 0; i < 3; i++) c += cell(await shot("wrist", [0.2, 0.5, 1.2][i]), i * 300, 750, 300, 450);
  c += cell(await shot("wristHand", 1.0), 900, 750, 300, 450);
  await sheet("stock-presets-strike.jpg", 1200, 1200, c);
  await b.close();
}
